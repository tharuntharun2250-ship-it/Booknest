
const express = require("express");
const mongoose = require("mongoose");
const Member = require("../models/Member");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// Get all members
router.get("/", async (req, res) => {
  try {
    const members = await Member.find({
      manager: req.user.id
    }).sort({ createdAt: -1 });

    res.json(members);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch members"
    });
  }
});

// Add member
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, address, membershipId } = req.body;

    if (!name || !phone || !membershipId) {
      return res.status(400).json({
        message: "Name, phone and membership ID are required"
      });
    }

    const member = await Member.create({
      manager: req.user.id,
      name,
      email,
      phone,
      address,
      membershipId
    });

    res.status(201).json({
      message: "Member added successfully",
      member
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Membership ID already exists"
      });
    }

    res.status(500).json({
      message: "Failed to add member"
    });
  }
});

// Update member
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid member ID"
      });
    }

    const { name, email, phone, address } = req.body;

    const member = await Member.findOneAndUpdate(
      {
        _id: req.params.id,
        manager: req.user.id
      },
      { name, email, phone, address },
      { new: true, runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    res.json({
      message: "Member updated successfully",
      member
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update member"
    });
  }
});

// Delete member
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid member ID"
      });
    }

    const member = await Member.findOne({
      _id: req.params.id,
      manager: req.user.id
    });

    if (!member) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    const activeTransaction = await Transaction.findOne({
      member: member._id,
      manager: req.user.id,
      status: "Issued"
    });

    if (activeTransaction) {
      return res.status(400).json({
        message: "Cannot delete a member with an active issued book"
      });
    }

    await member.deleteOne();

    res.json({
      message: "Member deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete member"
    });
  }
});

module.exports = router;
