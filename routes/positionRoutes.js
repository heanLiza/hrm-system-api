const express = require('express');
const router = express.Router();
const positionController = require('../controllers/positionController');
const { protect } = require('../middlewares/auth');

router.get('/', protect, positionController.getAllPositions);
router.get('/:id', protect, positionController.getPositionById);
router.post('/', protect, positionController.createPosition);
router.put('/:id', protect, positionController.updatePosition);
router.delete('/:id', protect, positionController.deletePosition);

module.exports = router;    