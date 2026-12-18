import BorrowRequest from "../models/BorrowRequest.js";
import Equipment from "../models/Equipment.js";

// Student creates borrowing request
export const createRequest = async (req, res) => {
  try {
    const {
      equipment,
      purpose,
      borrowDate,
      expectedReturnDate,
    } = req.body;

    if (!equipment || !purpose || !borrowDate || !expectedReturnDate) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (new Date(expectedReturnDate) <= new Date(borrowDate)) {
      return res.status(400).json({
        success: false,
        message: "Return date must be after borrow date",
      });
    }

    const item = await Equipment.findById(equipment);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    if (item.status !== "Available") {
      return res.status(400).json({
        success: false,
        message: "Equipment is not available",
      });
    }

    const request = await BorrowRequest.create({
      equipment,
      student: req.user._id,
      purpose,
      borrowDate,
      expectedReturnDate,
    });

    res.status(201).json({
      success: true,
      message: "Borrowing request submitted",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get borrowing requests
export const getRequests = async (req, res) => {
  try {
    const filter = req.user.role === "Student"
      ? { student: req.user._id }
      : {};

    const requests = await BorrowRequest.find(filter)
      .populate("equipment", "name assetCode category")
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve borrowing request
export const approveRequest = async (req, res) => {
  try {
    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      status: "Pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    const equipment = await Equipment.findOneAndUpdate(
      { _id: request.equipment, status: "Available" },
      {
        status: "Borrowed",
        assignedTo: request.student,
      },
      { new: true }
    );

    if (!equipment) {
      return res.status(409).json({
        success: false,
        message: "Equipment is no longer available",
      });
    }

    request.status = "Approved";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request approved successfully",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reject borrowing request
export const rejectRequest = async (req, res) => {
  try {
    const request = await BorrowRequest.findOneAndUpdate(
      { _id: req.params.id, status: "Pending" },
      { status: "Rejected" },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Request rejected successfully",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Return borrowed equipment
export const returnEquipment = async (req, res) => {
  try {
    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      status: "Approved",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Approved borrowing request not found",
      });
    }

    const equipment = await Equipment.findOneAndUpdate(
      {
        _id: request.equipment,
        status: "Borrowed",
        assignedTo: request.student,
      },
      {
        status: "Available",
        assignedTo: null,
      },
      { new: true }
    );

    if (!equipment) {
      return res.status(409).json({
        success: false,
        message: "Equipment is not currently assigned to this student",
      });
    }

    request.status = "Returned";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Equipment returned successfully",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};