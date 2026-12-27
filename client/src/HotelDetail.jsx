
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin, Star, Wifi, Coffee, Waves, CarFront, ShieldCheck,
  CalendarDays, Users, BedDouble, ArrowRight, Check, ChevronLeft
} from 'lucide-react';
import api from './api';
import { useAuth } from './AuthContext';

const defaultAmenities = [
  'Free Wi-Fi',
  'Breakfast available',
  'Swimming pool',
  'Free parking',
  'Air conditioning',
  'Private bathroom'
];

const defaultRooms = [
  {
    id: 'standard',
    name: 'Standard Double Room',
    description: 'Comfortable room with a double bed.',
    capacity: 2,
    beds: '1 double bed',
    breakfast: false,
    refundable: true,
    priceMultiplier: 1
  },
  {
    id: 'deluxe',
    name: 'Deluxe Room',
    description: 'A spacious room for a relaxing stay.',
    capacity: 2,
    beds: '1 king bed',
    breakfast: true,
    refundable: true,
    priceMultiplier: 1.35
  },
  {
    id: 'family',
    name: 'Family Room',
    description: 'Extra space for families or small groups.',
    capacity: 4,
    beds: '1 double bed + 2 single beds',
    breakfast: true,
    refundable: false,
    priceMultiplier: 1.75
  }
];

function nightsBetween(start, end) {
  if (!start || !end) return 1;

  const nights = Math.round(
    (new Date(end) - new Date(start)) / 86400000
  );

  return Math.max(1, nights);
}

function HotelDetail({ id }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState('standard');
  const [notes, setNotes] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');

  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    async function loadHotel() {
      setLoading(true);
      try {
        const [serviceResponse, reviewResponse] = await Promise.all([
          api.get('/services'),
          api.get('/reviews', { params: { service: id } })
        ]);

        const found = serviceResponse.data.find(
          item => item._id === id && item.type === 'stay'
        );

        if (!found) {
          setError('This property could not be found.');
        } else {
          setHotel(found);
          setReviews(reviewResponse.data);
        }
      } catch {
        setError('Could not load this property. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadHotel();
  }, [id]);

  const details = hotel?.details || {};

  const photos = useMemo(() => {
    const gallery = Array.isArray(details.gallery)
      ? details.gallery.filter(Boolean)
      : [];

    return [...new Set([hotel?.image, ...gallery].filter(Boolean))];
  }, [hotel, details.gallery]);

  const roomOptions = Array.isArray(details.roomOptions) &&
    details.roomOptions.length
    ? details.roomOptions
    : defaultRooms;

  const amenities = Array.isArray(details.amenities) &&
    details.amenities.length
    ? details.amenities
    : defaultAmenities;

  const room = roomOptions.find(r => r.id === selectedRoom) ||
    roomOptions[0];

  const nights = nightsBetween(checkIn, checkOut);

  const pricePerNight = hotel
    ? Math.round(Number(hotel.price) * Number(room.priceMultiplier || 1))
    : 0;

  const total = pricePerNight * nights * rooms;

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
      reviews.length
    : Number(details.rating || 0);

  const today = new Date().toISOString().slice(0, 10);

  async function bookHotel() {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setBookingMessage('Please select valid check-in and check-out dates.');
      return;
    }

    if (guests > Number(room.capacity || 2) * rooms) {
      setBookingMessage(
        `This room selection accommodates up to ${Number(room.capacity || 2) * rooms} guests.`
      );
      return;
    }

    setBookingLoading(true);
    setBookingMessage('');

    try {
      const response = await api.post('/bookings', {
        serviceIds: [id],
        travelDate: checkIn,
        passengers: guests,
        quantity: rooms,
        startDate: checkIn,
        endDate: checkOut,
        notes: [
          notes,
          `Property: ${hotel.title}`,
          `Room: ${room.name}`,
          `Guests: ${guests}`,
          `Rooms: ${rooms}`,
          `Nights: ${nights}`,
          `Breakfast: ${room.breakfast ? 'Included' : 'Not included'}`,
          `Cancellation: ${room.refundable ? 'Refundable option' : 'Non-refundable option'}`
        ].filter(Boolean).join('\n'),
        roomType: room.name
      });

      setBookingMessage(
        `Reservation request ${response.data.bookingCode} created. Status: ${response.data.status}.`
      );
    } catch (e) {
      setBookingMessage(
        e.response?.data?.message || 'Could not create your reservation.'
      );
    } finally {
      setBookingLoading(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await api.post('/reviews', {
        service: id,
        rating: Number(rating),
        comment
      });

      const response = await api.get('/reviews', {
        params: { service: id }
      });

      setReviews(response.data);
      setComment('');
      setReviewMessage('Thank you! Your review has been submitted.');
    } catch (e) {
      setReviewMessage(
        e.response?.data?.message || 'Could not submit your review.'
      );
    }
  }

  if (loading) {
    return <main className="page container"><p>Loading property…</p></main>;
  }

  if (error || !hotel) {
    return (
      <main className="page container">
        <p className="error">{error || 'Property not found.'}</p>
        <Link to="/explore">Back to search</Link>
      </main>
    );
  }

  return (
    <main className="page container hotel-detail-page">
      <Link to="/explore?type=stay" className="hotel-back">
        <ChevronLeft size={17} /> Back to stays
      </Link>

      <section className="hotel-title-row">
        <div>
          <div className="eyebrow dark">ZAD STAYS / PROPERTY DETAILS</div>

          <h1 className="page-title">{hotel.title}</h1>

          <p className="hotel-location">
            <MapPin size={17} /> {hotel.location}
          </p>

          <div className="hotel-rating">
            <span className="hotel-stars">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={15}
                  fill={index < Math.round(averageRating) ? 'currentColor' : 'none'}
                />
              ))}
            </span>

            {averageRating > 0
              ? <strong>{averageRating.toFixed(1)} / 5</strong>
              : <span>Not rated yet</span>}

            <span>· {reviews.length} guest reviews</span>
          </div>
        </div>

        <div className="hotel-price-header">
          <small>Starting from</small>
          <strong>{hotel.currency} {Number(hotel.price).toLocaleString()}</strong>
          <span>per room / night</span>
        </div>
      </section>

      <section className="hotel-gallery">
        <div className="hotel-gallery-main">
          <img
            src={photos[activePhoto] || hotel.image}
            alt={`${hotel.title} view`}
          />
        </div>

        <div className="hotel-gallery-thumbs">
          {photos.slice(0, 4).map((photo, index) => (
            <button
              key={photo}
              className={activePhoto === index ? 'selected' : ''}
              onClick={() => setActivePhoto(index)}
              aria-label={`View property photo ${index + 1}`}
            >
              <img src={photo} alt={`Property photo ${index + 1}`} />
            </button>
          ))}
        </div>
      </section>

      <section className="hotel-content-grid">
        <div className="hotel-main-content">
          <section className="hotel-section">
            <div className="eyebrow dark">ABOUT THE PROPERTY</div>
            <h2>Make yourself <em>at home.</em></h2>
            <p className="hotel-description">
              {hotel.description ||
                'Discover a comfortable place to stay and make the most of your journey.'}
            </p>

            {details.address && (
              <p className="hotel-address">
                <MapPin size={16} /> {details.address}
              </p>
            )}
          </section>

          <section className="hotel-section">
            <div className="eyebrow dark">PROPERTY FACILITIES</div>
            <h2>Everything you <em>need.</em></h2>

            <div className="amenities-grid">
              {amenities.map(amenity => (
                <div className="amenity" key={amenity}>
                  <Check size={17} /> {amenity}
                </div>
              ))}
            </div>
          </section>

          <section className="hotel-section hotel-room-section">
            <div className="eyebrow dark">CHOOSE YOUR ROOM</div>
            <h2>Find your <em>perfect stay.</em></h2>

            <p className="muted">
              Choose a room option below to calculate your estimated stay total.
            </p>

            {roomOptions.map(option => (
              <article
                className={`room-option ${selectedRoom === option.id ? 'selected' : ''}`}
                key={option.id}
              >
                <div className="room-option-main">
                  <div className="room-icon"><BedDouble size={26}/></div>

                  <div>
                    <h3>{option.name}</h3>
                    <p>{option.description}</p>
                    <div className="room-features">
                      <span><Users size={14}/> Up to {option.capacity} guests</span>
                      <span><BedDouble size={14}/> {option.beds}</span>
                    </div>

                    <div className="room-perks">
                      {option.breakfast && <span><Coffee size={14}/> Breakfast included</span>}
                      {option.refundable
                        ? <span className="refund"><ShieldCheck size={14}/> Refundable option</span>
                        : <span className="nonrefund">Non-refundable</span>}
                    </div>
                  </div>
                </div>

                <div className="room-option-price">
                  <strong>
                    {hotel.currency} {pricePerNight && selectedRoom === option.id
                      ? pricePerNight.toLocaleString()
                      : Math.round(Number(hotel.price) * Number(option.priceMultiplier || 1)).toLocaleString()}
                  </strong>
                  <small>per night</small>

                  <button
                    className={`btn ${selectedRoom === option.id ? 'btn-blue' : 'btn-outline'}`}
                    onClick={() => setSelectedRoom(option.id)}
                  >
                    {selectedRoom === option.id ? 'Selected' : 'Choose room'}
                  </button>
                </div>
              </article>
            ))}
          </section>

          <section className="hotel-section">
            <div className="eyebrow dark">GUEST EXPERIENCES</div>
            <h2>Reviews from <em>travelers.</em></h2>

            {reviews.length ? reviews.map(review => (
              <article className="hotel-review" key={review._id}>
                <div className="review-head">
                  <strong>{review.user?.name || 'ZAD guest'}</strong>
                  <span><Star size={14} fill="currentColor"/> {review.rating} / 5</span>
                </div>
                <p>{review.comment}</p>
                <small>{new Date(review.createdAt).toLocaleDateString()}</small>
              </article>
            )) : (
              <p className="muted">No guest reviews yet. Be the first to share your experience.</p>
            )}

            <form className="hotel-review-form" onSubmit={submitReview}>
              <h3>Share your feedback</h3>

              <label>
                Your rating
                <select value={rating} onChange={e => setRating(e.target.value)}>
                  {[5, 4, 3, 2, 1].map(n => (
                    <option key={n} value={n}>{n} / 5 stars</option>
                  ))}
                </select>
              </label>

              <label>
                Your review
                <textarea
                  required
                  minLength="5"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Tell other travelers about your experience"
                />
              </label>

              <button className="btn btn-outline">Submit review</button>
              {reviewMessage && <p className="notice">{reviewMessage}</p>}
            </form>
          </section>
        </div>

        <aside className="hotel-booking-panel">
          <div className="eyebrow dark">YOUR STAY</div>
          <h2>Reserve your <em>room.</em></h2>

          <label>
            <CalendarDays size={16}/> Check-in
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={e => {
                setCheckIn(e.target.value);
                if (checkOut && e.target.value >= checkOut) {
                  setCheckOut('');
                }
              }}
            />
          </label>

          <label>
            <CalendarDays size={16}/> Check-out
            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={e => setCheckOut(e.target.value)}
            />
          </label>

          <label>
            <Users size={16}/> Guests
            <select value={guests} onChange={e => setGuests(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </label>

          <label>
            <BedDouble size={16}/> Rooms
            <select value={rooms} onChange={e => setRooms(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map(n => (
                <option key={n} value={n}>{n} room{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </label>

          <div className="hotel-selected-room">
            <small>Selected room</small>
            <strong>{room.name}</strong>
            <span>{room.breakfast ? 'Breakfast included' : 'Room only'}</span>
          </div>

          <div className="hotel-total">
            <div><span>Price per night</span><strong>{hotel.currency} {pricePerNight.toLocaleString()}</strong></div>
            <div><span>Number of nights</span><strong>{nights}</strong></div>
            <div><span>Number of rooms</span><strong>{rooms}</strong></div>
            <div className="hotel-total-final"><span>Estimated total</span><strong>{hotel.currency} {total.toLocaleString()}</strong></div>
          </div>

          <label>
            Special requests
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any requests for your stay?"
            />
          </label>

          <button
            className="btn btn-blue full"
            disabled={!checkIn || !checkOut || checkOut <= checkIn || bookingLoading}
            onClick={bookHotel}
          >
            {bookingLoading ? 'Submitting…' : 'Request reservation'}
            <ArrowRight size={17}/>
          </button>

          <p className="hotel-booking-note">
            <ShieldCheck size={16}/> Reservation request only. Availability and final confirmation are handled by ZAD.
          </p>

          {bookingMessage && <p className="notice">{bookingMessage}</p>}
        </aside>
      </section>
    </main>
  );
}

export default HotelDetail;

