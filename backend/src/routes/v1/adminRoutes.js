const express = require('express');
const { protect } = require('../../middleware/auth');
const { restrictTo } = require('../../middleware/roleCheck');
const User = require('../../models/User');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.use(protect, restrictTo('admin'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints (role-based access control demo)
 */

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of all users }
 *       403: { description: Forbidden - not an admin }
 */
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: { users: users.map((u) => u.toSafeObject()) },
    });
  })
);

module.exports = router;
