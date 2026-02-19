const pool = require("../config/db");

// Get profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT id, name, email, role, phone, address, pincode, profile_image, about
       FROM users WHERE id = $1`,
      [userId]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const { phone, address, pincode, profile_image, about } = req.body;

    const result = await pool.query(
      `UPDATE users
       SET phone=$1, address=$2, pincode=$3, profile_image=$4, about=$5
       WHERE id=$6
       RETURNING id, name, email, role, phone, address, pincode, profile_image, about`,
      [phone, address, pincode, profile_image, about, userId]
    );

    res.json({
      message: "Profile updated",
      user: result.rows[0],
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};