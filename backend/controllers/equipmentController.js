
import Equipment from "../models/Equipment.js";

export const getEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: equipment.length,
      data: equipment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createEquipment = async (req, res) => {
  try {
    const { name, assetCode, category, location, description, purchaseDate } = req.body;

    if (!name || !assetCode || !category || !location) {
      return res.status(400).json({
        success: false,
        message: "Name, asset code, category and location are required",
      });
    }

    const equipment = await Equipment.create({
      name,
      assetCode,
      category,
      location,
      description,
      purchaseDate,
    });

    res.status(201).json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
    }

    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Equipment deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: "Invalid equipment ID" });
  }
};


export const updateEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

