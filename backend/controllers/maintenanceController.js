
import Maintenance from "../models/Maintenance.js";
import Equipment from "../models/Equipment.js";

export const createMaintenance = async (req, res) => {
  try {
    const { equipment, issue, priority } = req.body;

    if (!equipment || !issue?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Equipment and issue description are required",
      });
    }

    const item = await Equipment.findById(equipment);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    if (item.status === "Borrowed") {
      return res.status(400).json({
        success: false,
        message: "Borrowed equipment cannot be reported for maintenance",
      });
    }

    if (item.status === "Maintenance") {
      return res.status(400).json({
        success: false,
        message: "Equipment is already under maintenance",
      });
    }

    const report = await Maintenance.create({
      equipment,
      reportedBy: req.user._id,
      issue: issue.trim(),
      priority: priority || "Medium",
    });

    item.status = "Maintenance";
    await item.save();

    const populatedReport = await Maintenance.findById(report._id)
      .populate("equipment", "name assetCode")
      .populate("reportedBy", "name email");

    res.status(201).json({
      success: true,
      message: "Maintenance report submitted successfully",
      data: populatedReport,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMaintenance = async (req, res) => {
  try {
    const filter = ["Admin", "Lab Assistant"].includes(req.user.role)
      ? {}
      : { reportedBy: req.user._id };

    const reports = await Maintenance.find(filter)
      .populate("equipment", "name assetCode status")
      .populate("reportedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateMaintenance = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;

    const report = await Maintenance.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Maintenance report not found",
      });
    }

    if (status && !["Reported", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid maintenance status",
      });
    }

    if (status) report.status = status;

    if (resolutionNotes !== undefined) {
      report.resolutionNotes = resolutionNotes;
    }

    await report.save();

    if (report.status === "Resolved") {
      const otherOpenReports = await Maintenance.exists({
        equipment: report.equipment,
        _id: { $ne: report._id },
        status: { $ne: "Resolved" },
      });

      if (!otherOpenReports) {
        await Equipment.findOneAndUpdate(
          { _id: report.equipment, status: "Maintenance" },
          { status: "Available" }
        );
      }
    }

    const updatedReport = await Maintenance.findById(report._id)
      .populate("equipment", "name assetCode status")
      .populate("reportedBy", "name email");

    res.status(200).json({
      success: true,
      message: "Maintenance report updated successfully",
      data: updatedReport,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
