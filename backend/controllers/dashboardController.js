import Equipment from "../models/Equipment.js";
import BorrowRequest from "../models/BorrowRequest.js";
import Maintenance from "../models/Maintenance.js";
import User from "../models/User.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalEquipment,
      availableEquipment,
      borrowedEquipment,
      maintenanceEquipment,
      pendingRequests,
      totalUsers,
      activeMaintenance,
    ] = await Promise.all([
      Equipment.countDocuments(),
      Equipment.countDocuments({ status: "Available" }),
      Equipment.countDocuments({ status: "Borrowed" }),
      Equipment.countDocuments({ status: "Maintenance" }),
      BorrowRequest.countDocuments({ status: "Pending" }),
      User.countDocuments(),
      Maintenance.countDocuments({ status: { $ne: "Resolved" } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalEquipment,
        availableEquipment,
        borrowedEquipment,
        maintenanceEquipment,
        pendingRequests,
        totalUsers,
        activeMaintenance,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};