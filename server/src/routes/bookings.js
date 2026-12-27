
import { Router } from 'express';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const {
      serviceIds,
      travelDate,
      passengers = 1,
      notes = '',
      quantity = 1,
      startDate = '',
      endDate = '',
      roomType = ''
    } = req.body;

    if (!Array.isArray(serviceIds) || !serviceIds.length || !travelDate) {
      return res.status(400).json({
        message: 'Choose at least one service and a travel date.'
      });
    }

    const guestCount = Number(passengers);
    const roomCount = Number(quantity);

    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
      return res.status(400).json({ message: 'Invalid guest count.' });
    }

    if (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 10) {
      return res.status(400).json({ message: 'Invalid room quantity.' });
    }

    if (startDate && endDate && endDate <= startDate) {
      return res.status(400).json({
        message: 'Check-out must be after check-in.'
      });
    }

    const services = await Service.find({
      _id: { $in: serviceIds },
      active: true
    });

    if (services.length !== serviceIds.length) {
      return res.status(400).json({
        message: 'One or more selected services are unavailable.'
      });
    }

    const hotelService = services.find(service => service.type === 'stay');

    let nights = 1;

    if (hotelService && startDate && endDate) {
      nights = Math.max(
        1,
        Math.round(
          (new Date(endDate) - new Date(startDate)) / 86400000
        )
      );
    }
    
const total = services.reduce((sum, service) => {
  if (service.type === 'stay') {
    const roomOptions = service.details?.roomOptions || [];
    const selectedRoom = roomOptions.find(r => r.name === roomType);

    const multiplier = Number(selectedRoom?.priceMultiplier || 1);
    const roomPrice = service.price * multiplier;

    return sum + roomPrice * roomCount * nights;
  }

  return sum + service.price * guestCount;
}, 0);

    const booking = await Booking.create({
      user: req.user._id,
      items: services.map(service => ({
        service: service._id,
        quantity: hotelService && service._id.equals(hotelService._id)
          ? roomCount
          : 1,
        startDate,
        endDate
      })),
      travelDate,
      passengers: guestCount,
      notes: roomType ? `${notes}\nRoom type: ${roomType}` : notes,
      total,
      currency: services[0].currency
    });

    res.status(201).json(
      await booking.populate('items.service')
    );
  } catch (e) {
    next(e);
  }
});

router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(
      await Booking.find({ user: req.user._id })
        .populate('items.service')
        .sort({ createdAt: -1 })
    );
  } catch (e) {
    next(e);
  }
});

router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Booking.find()
        .populate('user', 'name email')
        .populate('items.service')
        .sort({ createdAt: -1 })
    );
  } catch (e) {
    next(e);
  }
});

router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];

    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('items.service');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    res.json(booking);
  } catch (e) {
    next(e);
  }
});

export default router;
