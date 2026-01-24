import React, { useState } from 'react';
import { MapPin, Calendar, Clock, DollarSign, Users, Star, Search, Lock, Trophy, UserCheck, ExternalLink, Download, Video, Award } from 'lucide-react';

export default function MatchPoint() {
  const [userTier, setUserTier] = useState('guest'); // guest, free, premium
  const [location, setLocation] = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [activeTab, setActiveTab] = useState('courts'); // courts, captain, coach, community, player
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [bookingDetails, setBookingDetails] = useState({
    date: '',
    time: '',
    duration: '60'
  });
  const [showReviews, setShowReviews] = useState(null);
  const [newPost, setNewPost] = useState('');
  const [communityFilter, setCommunityFilter] = useState('all'); // all, players, events, questions
  const [showClubConnect, setShowClubConnect] = useState(false);
  const [selectedClubSystem, setSelectedClubSystem] = useState('');
  const [clubCredentials, setClubCredentials] = useState({ username: '', password: '', clubId: '' });
  const [connectedClubs, setConnectedClubs] = useState([]);
  const [savedCourts, setSavedCourts] = useState([]);

  // Mock court data
  const courts = [
    {
      id: 1,
      name: 'Central Park Tennis Courts',
      type: 'public',
      distance: '0.5 miles',
      rating: 4.2,
      price: 'Free',
      surface: 'Hard Court',
      courts: 6,
      available: true,
      amenities: ['Lights', 'Water Fountain'],
      address: '123 Park Ave'
    },
    {
      id: 2,
      name: 'Riverside Community Courts',
      type: 'public',
      distance: '1.2 miles',
      rating: 3.8,
      price: 'Free',
      surface: 'Hard Court',
      courts: 4,
      available: true,
      amenities: ['Parking'],
      address: '456 River Rd'
    },
    {
      id: 3,
      name: 'Elite Tennis Club',
      type: 'premium',
      distance: '2.1 miles',
      rating: 4.8,
      price: '$25/hour',
      surface: 'Clay Court',
      courts: 8,
      available: true,
      amenities: ['Pro Shop', 'Locker Rooms', 'Café', 'Lights'],
      address: '789 Elite Blvd'
    },
    {
      id: 4,
      name: 'Tennis World Indoor',
      type: 'premium',
      distance: '3.5 miles',
      rating: 4.6,
      price: '$30/hour',
      surface: 'Indoor Hard Court',
      courts: 10,
      available: true,
      amenities: ['Indoor', 'AC', 'Pro Shop', 'Lessons Available'],
      address: '321 Sports Center Dr'
    },
    {
      id: 5,
      name: 'Lakeside Public Courts',
      type: 'public',
      distance: '4.0 miles',
      rating: 4.0,
      price: 'Free',
      surface: 'Hard Court',
      courts: 3,
      available: true,
      amenities: ['Scenic View', 'Parking'],
      address: '555 Lake St'
    }
  ];

  // Mock coach data
  const coaches = [
    {
      id: 1,
      name: 'Sarah Martinez',
      rating: 4.9,
      reviewCount: 47,
      experience: '15 years',
      specialty: 'Advanced Players & Tournament Prep',
      certifications: ['USPTA', 'PTR'],
      price: '$80/hour',
      availability: 'Mon-Fri afternoons',
      distance: '1.2 miles',
      image: '👩‍🏫',
      calendarSync: ['Google', 'Apple', 'Outlook'],
      reviews: [
        { user: 'Mike T.', rating: 5, text: 'Sarah helped me prepare for my first tournament. Her technical expertise is incredible!', date: 'Jan 2026' },
        { user: 'Lisa K.', rating: 5, text: 'Best coach I\'ve ever had. Really understands the mental game.', date: 'Dec 2025' },
        { user: 'James R.', rating: 4, text: 'Great coach, very professional. Scheduling can be tricky.', date: 'Nov 2025' }
      ]
    },
    {
      id: 2,
      name: 'Michael Chen',
      rating: 4.8,
      reviewCount: 32,
      experience: '10 years',
      specialty: 'Juniors & Beginners',
      certifications: ['USPTA', 'SafeSport'],
      price: '$65/hour',
      availability: 'Weekends & evenings',
      distance: '2.5 miles',
      image: '👨‍🏫',
      calendarSync: ['Google', 'Apple'],
      reviews: [
        { user: 'Parent - Amy', rating: 5, text: 'Michael is amazing with kids! My son loves his lessons.', date: 'Jan 2026' },
        { user: 'Tom B.', rating: 5, text: 'Patient and encouraging. Perfect for beginners.', date: 'Dec 2025' }
      ]
    },
    {
      id: 3,
      name: 'Jennifer Williams',
      rating: 4.7,
      reviewCount: 28,
      experience: '8 years',
      specialty: 'Women\'s Doubles & Strategy',
      certifications: ['PTR', 'USPTA'],
      price: '$70/hour',
      availability: 'Tue-Thu mornings',
      distance: '3.0 miles',
      image: '👩‍💼',
      calendarSync: ['Google', 'Outlook'],
      reviews: [
        { user: 'Rachel M.', rating: 5, text: 'Jen transformed our doubles game. Strategic genius!', date: 'Jan 2026' },
        { user: 'Karen S.', rating: 4, text: 'Very knowledgeable about positioning and shot selection.', date: 'Dec 2025' }
      ]
    },
    {
      id: 4,
      name: 'David Rodriguez',
      rating: 4.9,
      reviewCount: 53,
      experience: '20 years',
      specialty: 'Elite Performance & Mental Game',
      certifications: ['USPTA Master Professional', 'Sports Psychology'],
      price: '$120/hour',
      availability: 'By appointment',
      distance: '1.8 miles',
      image: '🏆',
      calendarSync: ['Google', 'Apple', 'Outlook', 'iCal'],
      reviews: [
        { user: 'Alex P.', rating: 5, text: 'Worth every penny. David helped me break through to the next level.', date: 'Jan 2026' },
        { user: 'Chris D.', rating: 5, text: 'His mental game training is unmatched. Changed how I compete.', date: 'Dec 2025' },
        { user: 'Taylor W.', rating: 5, text: 'Best investment in my tennis career.', date: 'Nov 2025' }
      ]
    }
  ];

  // Mock team data for Captain Corner
  const myTeams = [
    {
      id: 1,
      name: 'Seattle Smashers',
      league: 'USTA 4.0 Adult',
      season: 'Spring 2026',
      teamNumber: 'PNW-2026-4.0-12345',
      record: '8-2',
      nextMatch: 'Jan 28, 2026 vs Portland Aces'
    },
    {
      id: 2,
      name: 'Weekend Warriors',
      league: 'USTA 3.5 Mixed Doubles',
      season: 'Winter 2026',
      teamNumber: 'PNW-2026-3.5M-67890',
      record: '5-3',
      nextMatch: 'Jan 30, 2026 vs Bellevue Blasters'
    }
  ];

  // Mock community posts
  const communityPosts = [
    {
      id: 1,
      type: 'player',
      user: 'Alex Chen',
      userLevel: '4.0',
      avatar: '🎾',
      time: '2 hours ago',
      title: 'Looking for doubles partner - 4.0 level',
      content: 'Hey everyone! Looking for a regular doubles partner for weekday morning matches. I play at Riverside Courts. Message me if interested!',
      likes: 12,
      comments: 5,
      isPremium: false
    },
    {
      id: 2,
      type: 'event',
      user: 'Tennis Seattle Meetup',
      userLevel: 'Organizer',
      avatar: '🏆',
      time: '5 hours ago',
      title: 'Weekend Round Robin - All Levels Welcome!',
      content: 'Join us this Saturday at Central Park for our monthly round robin! 10am-2pm. $10 entry includes lunch. Great way to meet new players!',
      likes: 24,
      comments: 8,
      isPremium: true
    },
    {
      id: 3,
      type: 'question',
      user: 'Sarah M.',
      userLevel: '3.5',
      avatar: '❓',
      time: '1 day ago',
      title: 'Best strings for arm pain?',
      content: 'Dealing with some tennis elbow. Any recommendations for softer strings that helped you? Currently using poly.',
      likes: 8,
      comments: 15,
      isPremium: false
    },
    {
      id: 4,
      type: 'player',
      user: 'Mike Rodriguez',
      userLevel: '3.0',
      avatar: '🎾',
      time: '1 day ago',
      title: 'New to area - where to play?',
      content: 'Just moved to Seattle! Looking for friendly 3.0-3.5 players and recommendations for best public courts. Thanks!',
      likes: 15,
      comments: 12,
      isPremium: false
    },
    {
      id: 5,
      type: 'event',
      user: 'Elite Tennis Club',
      userLevel: 'Club',
      avatar: '🌟',
      time: '2 days ago',
      title: 'Free Demo Day - Try New Racquets!',
      content: 'Wilson, Babolat, and Head demo racquets available this Sunday. Stop by anytime 9am-5pm. Free for all members!',
      likes: 31,
      comments: 6,
      isPremium: true
    },
    {
      id: 6,
      type: 'question',
      user: 'Jennifer K.',
      userLevel: '4.5',
      avatar: '❓',
      time: '3 days ago',
      title: 'Tournament prep tips?',
      content: 'First tournament coming up in 2 weeks. Any advice on mental preparation and warm-up routines?',
      likes: 19,
      comments: 22,
      isPremium: false
    }
  ];

  // Club management systems
  const clubSystems = [
    {
      id: 'courtreserve',
      name: 'CourtReserve',
      description: 'Popular club management & booking system',
      fields: ['username', 'password', 'clubId'],
      logo: '🎾',
      color: 'blue'
    },
    {
      id: 'playyourcourt',
      name: 'PlayYourCourt',
      description: 'Tennis club scheduling platform',
      fields: ['email', 'password'],
      logo: '🏟️',
      color: 'green'
    },
    {
      id: 'clubspark',
      name: 'ClubSpark',
      description: 'LTA club management system',
      fields: ['username', 'password', 'clubCode'],
      logo: '⚡',
      color: 'purple'
    },
    {
      id: 'tennisbookings',
      name: 'TennisBookings',
      description: 'Online court booking system',
      fields: ['email', 'password', 'facilityId'],
      logo: '📅',
      color: 'orange'
    },
    {
      id: 'clubautomation',
      name: 'Club Automation',
      description: 'Complete club management suite',
      fields: ['username', 'password', 'clubNumber'],
      logo: '🤖',
      color: 'indigo'
    },
    {
      id: 'other',
      name: 'Other System',
      description: 'Custom club management system',
      fields: ['username', 'password', 'apiEndpoint', 'clubId'],
      logo: '🔧',
      color: 'gray'
    }
  ];

  const handleConnectClub = () => {
    if (!selectedClubSystem || !clubCredentials.username || !clubCredentials.password) {
      alert('Please fill in all required fields');
      return;
    }

    const system = clubSystems.find(s => s.id === selectedClubSystem);
    const newClub = {
      id: Date.now(),
      system: system.name,
      systemId: selectedClubSystem,
      username: clubCredentials.username,
      logo: system.logo,
      color: system.color,
      connectedAt: new Date().toLocaleDateString(),
      // Mock data that would come from the club's API
      upcomingReservations: [
        { date: 'Jan 26, 2026', time: '10:00 AM', court: 'Court 3' },
        { date: 'Jan 29, 2026', time: '2:00 PM', court: 'Court 1' }
      ],
      memberSince: '2024',
      status: 'Active'
    };

    setConnectedClubs([...connectedClubs, newClub]);
    setShowClubConnect(false);
    setSelectedClubSystem('');
    setClubCredentials({ username: '', password: '', clubId: '' });
    alert(`✅ Successfully connected to ${system.name}!\n\nYour reservations and club data are now synced.`);
  };

  const handleDisconnectClub = (clubId) => {
    if (confirm('Are you sure you want to disconnect this club?')) {
      setConnectedClubs(connectedClubs.filter(c => c.id !== clubId));
    }
  };

  const handleSaveCourt = (court) => {
    if (userTier === 'guest') {
      setShowLogin(true);
      return;
    }
    
    if (savedCourts.find(c => c.id === court.id)) {
      setSavedCourts(savedCourts.filter(c => c.id !== court.id));
    } else {
      setSavedCourts([...savedCourts, court]);
    }
  };

  const isCourtSaved = (courtId) => {
    return savedCourts.some(c => c.id === courtId);
  };

  const filteredCourts = courts.filter(court => {
    if (userTier === 'guest' || userTier === 'free') {
      return court.type === 'public';
    }
    return true;
  });

  const handleBookCourt = (court) => {
    if (userTier === 'guest') {
      setShowLogin(true);
      setSelectedCourt(court);
    } else if (userTier === 'free' && court.type === 'premium') {
      alert('Upgrade to Premium to book private courts!');
    } else {
      alert(`Booking ${court.name}! (This would open a booking calendar)`);
    }
  };

  const handleBookCoach = (coach) => {
    if (userTier === 'guest') {
      setShowLogin(true);
    } else {
      setSelectedCoach(coach);
    }
  };

  const handleSyncCalendar = (calendarType) => {
    if (!bookingDetails.date || !bookingDetails.time) {
      alert('Please select date and time first!');
      return;
    }
    
    // In a real app, this would create calendar events
    alert(`✅ Lesson scheduled with ${selectedCoach.name}\n📅 ${bookingDetails.date} at ${bookingDetails.time}\n📍 Location will be confirmed\n\nSynced to ${calendarType} Calendar!`);
    setSelectedCoach(null);
    setBookingDetails({ date: '', time: '', duration: '60' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">MatchPoint</h1>
                <p className="text-gray-500 text-sm">Your complete tennis management platform</p>
              </div>
            </div>
            
            {/* User Tier Selector */}
            <div className="flex gap-2">
              <button
                onClick={() => setUserTier('guest')}
                className={`px-4 py-2 rounded-lg text-sm ${userTier === 'guest' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Guest
              </button>
              <button
                onClick={() => setUserTier('free')}
                className={`px-4 py-2 rounded-lg text-sm ${userTier === 'free' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Free Account
              </button>
              <button
                onClick={() => setUserTier('premium')}
                className={`px-4 py-2 rounded-lg text-sm ${userTier === 'premium' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Premium $9.99/mo
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mb-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('courts')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'courts' 
                  ? 'border-b-2 border-green-500 text-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Court Finder
              </div>
            </button>
            <button
              onClick={() => setActiveTab('captain')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'captain' 
                  ? 'border-b-2 border-green-500 text-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Captain Corner
              </div>
            </button>
            <button
              onClick={() => setActiveTab('coach')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'coach' 
                  ? 'border-b-2 border-green-500 text-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Coach Corner
              </div>
            </button>
            <button
              onClick={() => setActiveTab('community')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'community' 
                  ? 'border-b-2 border-green-500 text-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Community
              </div>
            </button>
            <button
              onClick={() => setActiveTab('player')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'player' 
                  ? 'border-b-2 border-green-500 text-green-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                My Play
              </div>
            </button>
          </div>

          {/* Access Level Info */}
          {activeTab === 'courts' && (
            <>
              {/* Location Search */}
              <div className="relative mb-4">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter your location (city, ZIP code)..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                />
                <button className="absolute right-2 top-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
                  <Search className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  {userTier === 'guest' && '👋 Viewing public courts only. Sign up free to save favorites!'}
                  {userTier === 'free' && '✅ Free account: View public courts & save favorites'}
                  {userTier === 'premium' && '⭐ Premium: Book any court instantly + exclusive discounts'}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Pricing Cards */}
        {activeTab === 'courts' && (userTier === 'guest' || userTier === 'free') && (
          <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl shadow-lg p-6 mb-6 text-white">
            <h2 className="text-2xl font-bold mb-2">Unlock Premium Courts</h2>
            <p className="mb-4">Book private clubs, get priority reservations & exclusive discounts</p>
            <div className="flex gap-4">
              <div className="bg-white/20 backdrop-blur rounded-lg p-4 flex-1">
                <div className="text-sm opacity-90">Free Forever</div>
                <div className="text-2xl font-bold">$0/mo</div>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>✓ Find public courts</li>
                  <li>✓ Save favorites</li>
                  <li>✗ Book premium courts</li>
                </ul>
              </div>
              <div className="bg-white text-gray-800 rounded-lg p-4 flex-1 relative">
                <div className="absolute -top-2 -right-2 bg-yellow-400 text-xs px-2 py-1 rounded-full font-bold">BEST VALUE</div>
                <div className="text-sm text-green-600">Premium</div>
                <div className="text-2xl font-bold">$9.99/mo</div>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>✓ All free features</li>
                  <li>✓ Book ANY court</li>
                  <li>✓ Priority reservations</li>
                  <li>✓ 10% discounts</li>
                </ul>
                <button 
                  onClick={() => setUserTier('premium')}
                  className="w-full mt-3 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold"
                >
                  Upgrade Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* COURT FINDER TAB */}
        {activeTab === 'courts' && (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCourts.map(court => (
              <div key={court.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                <div className={`h-2 ${court.type === 'public' ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
                
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{court.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <MapPin className="w-4 h-4" />
                        <span>{court.distance}</span>
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          {court.rating}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        court.type === 'public' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {court.type === 'public' ? 'Public' : 'Premium'}
                      </div>
                      {court.type === 'public' && userTier !== 'guest' && (
                        <button
                          onClick={() => handleSaveCourt(court)}
                          className="p-2 hover:bg-gray-100 rounded-lg"
                          title={isCourtSaved(court.id) ? 'Remove from favorites' : 'Save to favorites'}
                        >
                          <Star className={`w-5 h-5 ${isCourtSaved(court.id) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-semibold">{court.price}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{court.courts} courts</span>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-3">
                    <strong>Surface:</strong> {court.surface}
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {court.amenities.map((amenity, idx) => (
                      <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {amenity}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => handleBookCourt(court)}
                    className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                      court.type === 'premium' && userTier !== 'premium'
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                    disabled={court.type === 'premium' && userTier !== 'premium'}
                  >
                    {court.type === 'public' ? (
                      <span className="flex items-center justify-center gap-2">
                        <MapPin className="w-4 h-4" />
                        View Details
                      </span>
                    ) : userTier === 'premium' ? (
                      <span className="flex items-center justify-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Book Now
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Lock className="w-4 h-4" />
                        Premium Only
                      </span>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CAPTAIN CORNER TAB */}
        {activeTab === 'captain' && (
          <div className="space-y-6">
            {/* USTA Quick Links */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <ExternalLink className="w-6 h-6 text-green-600" />
                USTA Quick Links
              </h2>
              <div className="grid md:grid-cols-3 gap-4">
                <a
                  href="https://www.usta.com/en/home/play/tennis-near-me.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Trophy className="w-5 h-5 text-green-600" />
                    <h3 className="font-bold">Find Leagues</h3>
                  </div>
                  <p className="text-sm text-gray-600">Search USTA leagues near you</p>
                </a>
                
                <a
                  href="https://www.usta.com/en/home/stay-current/national/usta-league-resources-for-team-captains.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="w-5 h-5 text-green-600" />
                    <h3 className="font-bold">Captain Resources</h3>
                  </div>
                  <p className="text-sm text-gray-600">Tools & guides for captains</p>
                </a>

                <a
                  href="https://tennislink.usta.com/leagues/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="w-5 h-5 text-green-600" />
                    <h3 className="font-bold">TennisLink</h3>
                  </div>
                  <p className="text-sm text-gray-600">Manage teams & schedules</p>
                </a>
              </div>
            </div>

            {/* My Teams */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-green-600" />
                My Teams
              </h2>
              
              {userTier === 'guest' ? (
                <div className="text-center py-8">
                  <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">Sign up to manage your USTA teams</p>
                  <button
                    onClick={() => setShowLogin(true)}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600"
                  >
                    Sign Up Free
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myTeams.map(team => (
                    <div key={team.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-lg">{team.name}</h3>
                          <p className="text-sm text-gray-600">{team.league} • {team.season}</p>
                        </div>
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                          {team.record}
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Award className="w-4 h-4" />
                          <span>Team #: {team.teamNumber}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>Next: {team.nextMatch}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 text-sm font-semibold flex items-center justify-center gap-2">
                          <Calendar className="w-4 h-4" />
                          View Schedule
                        </button>
                        <button className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 text-sm font-semibold flex items-center justify-center gap-2">
                          <Download className="w-4 h-4" />
                          Export Calendar
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <button className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-green-500 hover:text-green-600 transition-colors">
                    + Add New Team
                  </button>
                </div>
              )}
            </div>

            {/* My Clubs Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-green-600" />
                My Tennis Clubs
              </h2>
              
              {userTier === 'guest' ? (
                <div className="text-center py-8">
                  <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">Sign up to connect your tennis club accounts</p>
                  <button
                    onClick={() => setShowLogin(true)}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600"
                  >
                    Sign Up Free
                  </button>
                </div>
              ) : (
                <>
                  {/* Connected Clubs */}
                  {connectedClubs.length > 0 ? (
                    <div className="space-y-4 mb-4">
                      {connectedClubs.map(club => (
                        <div key={club.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="text-3xl">{club.logo}</div>
                              <div>
                                <h3 className="font-bold text-lg">{club.system}</h3>
                                <p className="text-sm text-gray-600">Connected as: {club.username}</p>
                                <p className="text-xs text-gray-500">Member since {club.memberSince} • Connected {club.connectedAt}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                                {club.status}
                              </span>
                              <button
                                onClick={() => handleDisconnectClub(club.id)}
                                className="text-red-500 hover:text-red-700 text-sm font-semibold"
                              >
                                Disconnect
                              </button>
                            </div>
                          </div>
                          
                          {club.upcomingReservations.length > 0 && (
                            <div className="bg-blue-50 rounded-lg p-3">
                              <h4 className="font-semibold text-sm mb-2">Upcoming Reservations:</h4>
                              {club.upcomingReservations.map((res, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm text-gray-700 mb-1">
                                  <Calendar className="w-4 h-4 text-blue-600" />
                                  <span>{res.date} at {res.time} - {res.court}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 mb-4 border-2 border-dashed border-gray-300 rounded-lg">
                      <p className="text-gray-600">No clubs connected yet</p>
                    </div>
                  )}

                  {/* Add Club Button */}
                  <button
                    onClick={() => setShowClubConnect(true)}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-green-500 hover:text-green-600 transition-colors font-semibold"
                  >
                    + Connect Tennis Club Account
                  </button>

                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Why connect your club?</strong> Sync your court reservations, view your schedule, access club events, and manage everything in one place!
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* COACH CORNER TAB */}
        {activeTab === 'coach' && (
          <div className="space-y-6">
            {/* Search Filters */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">Find Your Perfect Coach</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Search by name or specialty..."
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                />
                <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none">
                  <option>All Specialties</option>
                  <option>Beginners</option>
                  <option>Advanced</option>
                  <option>Juniors</option>
                  <option>Tournament Prep</option>
                </select>
                <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none">
                  <option>Any Price</option>
                  <option>Under $70/hr</option>
                  <option>$70-$90/hr</option>
                  <option>$90+/hr</option>
                </select>
              </div>
            </div>

            {/* Coach Listings */}
            <div className="grid md:grid-cols-2 gap-4">
              {coaches.map(coach => (
                <div key={coach.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="h-2 bg-gradient-to-r from-green-500 to-blue-500"></div>
                  
                  <div className="p-5">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="text-5xl">{coach.image}</div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">{coach.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{coach.rating}</span>
                          <span>({coach.reviewCount} reviews)</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                          <MapPin className="w-4 h-4" />
                          <span>{coach.distance}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{coach.price}</div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Experience:</strong> {coach.experience}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Specialty:</strong> {coach.specialty}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Available:</strong> {coach.availability}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {coach.certifications.map((cert, idx) => (
                        <span key={idx} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-semibold">
                          {cert}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowReviews(coach)}
                        className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 font-semibold text-sm flex items-center justify-center gap-2"
                      >
                        <Star className="w-4 h-4" />
                        Reviews
                      </button>
                      <button
                        onClick={() => handleBookCoach(coach)}
                        className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold text-sm flex items-center justify-center gap-2"
                      >
                        <Calendar className="w-4 h-4" />
                        Book
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COMMUNITY TAB */}
        {activeTab === 'community' && (
          <div className="space-y-6">
            {/* Community Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">Tennis Community</h2>
              
              {/* Post Filters */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setCommunityFilter('all')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    communityFilter === 'all' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  All Posts
                </button>
                <button
                  onClick={() => setCommunityFilter('players')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    communityFilter === 'players' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🎾 Find Players
                </button>
                <button
                  onClick={() => setCommunityFilter('events')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    communityFilter === 'events' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🏆 Events
                </button>
                <button
                  onClick={() => setCommunityFilter('questions')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    communityFilter === 'questions' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  ❓ Questions
                </button>
              </div>

              {/* Create Post */}
              {userTier !== 'guest' ? (
                <div className="border-2 border-gray-200 rounded-lg p-4">
                  <textarea
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    placeholder="Share with the community... (find players, ask questions, organize events)"
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none resize-none"
                    rows="3"
                  />
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex gap-2">
                      <button className="text-sm text-gray-600 hover:text-green-600">🎾 Find Player</button>
                      <button className="text-sm text-gray-600 hover:text-green-600">🏆 Event</button>
                      <button className="text-sm text-gray-600 hover:text-green-600">❓ Question</button>
                    </div>
                    <button
                      onClick={() => {
                        if (newPost.trim()) {
                          alert('Post created! (In a real app, this would add to the feed)');
                          setNewPost('');
                        }
                      }}
                      className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 font-semibold"
                    >
                      Post
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Lock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600 mb-3">Sign up to join the conversation!</p>
                  <button
                    onClick={() => setShowLogin(true)}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 font-semibold"
                  >
                    Join Community
                  </button>
                </div>
              )}
            </div>

            {/* Community Posts */}
            <div className="space-y-4">
              {communityPosts
                .filter(post => communityFilter === 'all' || post.type === communityFilter.slice(0, -1))
                .map(post => (
                  <div key={post.id} className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition-shadow">
                    {/* Post Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{post.avatar}</div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-gray-800">{post.user}</h3>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-semibold">
                              {post.userLevel}
                            </span>
                            {post.isPremium && (
                              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded font-semibold">
                                ⭐ Featured
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{post.time}</p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        post.type === 'player' ? 'bg-green-100 text-green-700' :
                        post.type === 'event' ? 'bg-purple-100 text-purple-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {post.type === 'player' ? '🎾 Player' : post.type === 'event' ? '🏆 Event' : '❓ Question'}
                      </div>
                    </div>

                    {/* Post Content */}
                    <h4 className="font-bold text-lg mb-2">{post.title}</h4>
                    <p className="text-gray-700 mb-4">{post.content}</p>

                    {/* Post Actions */}
                    <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                      <button className="flex items-center gap-2 text-gray-600 hover:text-green-600">
                        <Star className="w-4 h-4" />
                        <span className="text-sm font-semibold">{post.likes} likes</span>
                      </button>
                      <button className="flex items-center gap-2 text-gray-600 hover:text-green-600">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-semibold">{post.comments} comments</span>
                      </button>
                      {userTier !== 'guest' && (
                        <button className="flex items-center gap-2 text-gray-600 hover:text-green-600 ml-auto">
                          <span className="text-sm font-semibold">Reply</span>
                        </button>
                      )}
                      {userTier === 'guest' && (
                        <button
                          onClick={() => setShowLogin(true)}
                          className="text-sm text-green-600 hover:text-green-700 font-semibold ml-auto"
                        >
                          Sign up to reply
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {/* Premium Community Features Banner */}
            {userTier !== 'premium' && (
              <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl shadow-lg p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Unlock Premium Community Features</h3>
                <ul className="space-y-1 mb-4 text-sm">
                  <li>✓ Direct messaging with other players</li>
                  <li>✓ Create & manage private groups</li>
                  <li>✓ Featured event posts</li>
                  <li>✓ Advanced player matching</li>
                </ul>
                <button
                  onClick={() => setUserTier('premium')}
                  className="bg-white text-green-600 px-6 py-2 rounded-lg hover:bg-gray-100 font-semibold"
                >
                  Upgrade to Premium
                </button>
              </div>
            )}
          </div>
        )}

        {/* PLAYER SECTION / MY PLAY TAB */}
        {activeTab === 'player' && (
          <div className="space-y-6">
            {userTier === 'guest' ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <Lock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Sign Up to Track Your Tennis</h2>
                <p className="text-gray-600 mb-6">Save favorite courts, quick-book at your clubs, and track your play history</p>
                <button
                  onClick={() => setShowLogin(true)}
                  className="bg-green-500 text-white px-8 py-3 rounded-lg hover:bg-green-600 font-semibold"
                >
                  Sign Up Free
                </button>
              </div>
            ) : (
              <>
                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-green-600" />
                    Quick Book
                  </h2>
                  
                  {connectedClubs.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-4">
                      {connectedClubs.map(club => (
                        <div key={club.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="text-3xl">{club.logo}</div>
                            <div className="flex-1">
                              <h3 className="font-bold">{club.system}</h3>
                              <p className="text-sm text-gray-600">{club.username}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              // In real app, this would open the club's booking system
                              alert(`Opening ${club.system} booking portal...`);
                            }}
                            className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold flex items-center justify-center gap-2"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Book Court
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
                      <p className="text-gray-600 mb-3">No clubs connected</p>
                      <button
                        onClick={() => setActiveTab('captain')}
                        className="text-green-600 hover:text-green-700 font-semibold"
                      >
                        Connect a club →
                      </button>
                    </div>
                  )}
                </div>

                {/* Saved Courts */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Star className="w-6 h-6 text-green-600" />
                    My Favorite Courts
                  </h2>
                  
                  {savedCourts.length > 0 ? (
                    <div className="space-y-3">
                      {savedCourts.map(court => (
                        <div key={court.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-bold text-lg">{court.name}</h3>
                              <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {court.distance}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  {court.rating}
                                </span>
                                <span>{court.surface}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleSaveCourt(court)}
                              className="text-red-500 hover:text-red-700 text-sm font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
                      <p className="text-gray-600 mb-3">No saved courts yet</p>
                      <button
                        onClick={() => setActiveTab('courts')}
                        className="text-green-600 hover:text-green-700 font-semibold"
                      >
                        Find courts to save →
                      </button>
                    </div>
                  )}
                </div>

                {/* Nearby Public Courts */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-green-600" />
                    Public Courts Near You
                  </h2>
                  
                  <div className="mb-4">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Enter location to find nearby courts..."
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                      />
                      <button className="absolute right-2 top-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
                        <Search className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {courts.filter(c => c.type === 'public').map(court => (
                      <div key={court.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-green-500 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-bold">{court.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                              <MapPin className="w-4 h-4" />
                              <span>{court.distance}</span>
                              <span className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                {court.rating}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleSaveCourt(court)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                          >
                            <Star className={`w-5 h-5 ${isCourtSaved(court.id) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                          </button>
                        </div>

                        <div className="space-y-2 text-sm mb-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Price:</span>
                            <span className="font-semibold text-green-600">{court.price}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Surface:</span>
                            <span className="font-semibold">{court.surface}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Courts:</span>
                            <span className="font-semibold">{court.courts} available</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 text-sm font-semibold flex items-center justify-center gap-1">
                            <MapPin className="w-4 h-4" />
                            Directions
                          </button>
                          <button className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 text-sm font-semibold">
                            Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Clock className="w-6 h-6 text-green-600" />
                    Recent Activity
                  </h2>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                        ✓
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">Played at Central Park Courts</p>
                        <p className="text-sm text-gray-600">Yesterday, 3:00 PM</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                        📅
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">Booked lesson with Sarah Martinez</p>
                        <p className="text-sm text-gray-600">2 days ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        🏆
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">Joined Weekend Round Robin event</p>
                        <p className="text-sm text-gray-600">3 days ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Coach Reviews Modal */}
        {showReviews && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowReviews(null)}>
            <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-start gap-4 mb-6">
                <div className="text-5xl">{showReviews.image}</div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{showReviews.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-5 h-5 ${i < Math.floor(showReviews.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="font-bold">{showReviews.rating}</span>
                    <span className="text-gray-500">({showReviews.reviewCount} reviews)</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowReviews(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Reviews List */}
              <div className="space-y-4">
                {showReviews.reviews.map((review, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800">{review.user}</span>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{review.date}</span>
                    </div>
                    <p className="text-gray-700">{review.text}</p>
                  </div>
                ))}
              </div>

              {userTier !== 'guest' && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="font-bold mb-3">Leave a Review</h3>
                  <div className="flex gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button key={rating} className="hover:scale-110 transition-transform">
                        <Star className="w-6 h-6 text-gray-300 hover:text-yellow-400" />
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Share your experience..."
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none resize-none"
                    rows="3"
                  />
                  <button className="mt-2 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 font-semibold">
                    Submit Review
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Club Connection Modal */}
        {showClubConnect && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowClubConnect(false)}>
            <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-2">Connect Your Tennis Club</h2>
              <p className="text-gray-600 mb-6">Select your club's management system and enter your credentials to sync your account.</p>
              
              {!selectedClubSystem ? (
                <>
                  <h3 className="font-semibold mb-3">Choose Your Club System:</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {clubSystems.map(system => (
                      <button
                        key={system.id}
                        onClick={() => setSelectedClubSystem(system.id)}
                        className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-3xl">{system.logo}</div>
                          <div>
                            <h4 className="font-bold">{system.name}</h4>
                            <p className="text-sm text-gray-600">{system.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setSelectedClubSystem('');
                      setClubCredentials({ username: '', password: '', clubId: '' });
                    }}
                    className="mb-4 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    ← Back to system selection
                  </button>

                  {(() => {
                    const system = clubSystems.find(s => s.id === selectedClubSystem);
                    return (
                      <>
                        <div className="flex items-center gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
                          <div className="text-4xl">{system.logo}</div>
                          <div>
                            <h3 className="font-bold text-xl">{system.name}</h3>
                            <p className="text-sm text-gray-600">{system.description}</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {system.fields.includes('username') && (
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Username
                              </label>
                              <input
                                type="text"
                                value={clubCredentials.username}
                                onChange={(e) => setClubCredentials({...clubCredentials, username: e.target.value})}
                                placeholder="Enter your username"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                              />
                            </div>
                          )}

                          {system.fields.includes('email') && (
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Email
                              </label>
                              <input
                                type="email"
                                value={clubCredentials.username}
                                onChange={(e) => setClubCredentials({...clubCredentials, username: e.target.value})}
                                placeholder="Enter your email"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                              />
                            </div>
                          )}

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Password
                            </label>
                            <input
                              type="password"
                              value={clubCredentials.password}
                              onChange={(e) => setClubCredentials({...clubCredentials, password: e.target.value})}
                              placeholder="Enter your password"
                              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                            />
                          </div>

                          {(system.fields.includes('clubId') || system.fields.includes('clubCode') || 
                            system.fields.includes('clubNumber') || system.fields.includes('facilityId')) && (
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                {system.fields.includes('clubCode') ? 'Club Code' :
                                 system.fields.includes('clubNumber') ? 'Club Number' :
                                 system.fields.includes('facilityId') ? 'Facility ID' : 'Club ID'}
                              </label>
                              <input
                                type="text"
                                value={clubCredentials.clubId}
                                onChange={(e) => setClubCredentials({...clubCredentials, clubId: e.target.value})}
                                placeholder={`Enter your ${system.fields.includes('clubCode') ? 'club code' : 
                                             system.fields.includes('clubNumber') ? 'club number' :
                                             system.fields.includes('facilityId') ? 'facility ID' : 'club ID'}`}
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                              />
                            </div>
                          )}

                          {system.fields.includes('apiEndpoint') && (
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                API Endpoint URL
                              </label>
                              <input
                                type="url"
                                placeholder="https://your-club-system.com/api"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                              />
                            </div>
                          )}

                          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
                            <div className="flex items-start gap-2">
                              <Lock className="w-5 h-5 text-yellow-600 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-semibold text-yellow-800 mb-1">🔒 Secure Connection</p>
                                <p className="text-yellow-700">Your credentials are encrypted and stored securely. We use them only to sync your club data. You can disconnect anytime.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                          <button
                            onClick={() => setShowClubConnect(false)}
                            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleConnectClub}
                            className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold"
                          >
                            Connect Club
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        )}

        {/* Coach Booking Modal */}
        {selectedCoach && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCoach(null)}>
            <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-4">Book Lesson with {selectedCoach.name}</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={bookingDetails.date}
                    onChange={(e) => setBookingDetails({...bookingDetails, date: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={bookingDetails.time}
                    onChange={(e) => setBookingDetails({...bookingDetails, time: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration</label>
                  <select
                    value={bookingDetails.duration}
                    onChange={(e) => setBookingDetails({...bookingDetails, duration: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  >
                    <option value="30">30 minutes</option>
                    <option value="60">60 minutes</option>
                    <option value="90">90 minutes</option>
                  </select>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-800 mb-2 font-semibold">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Sync to Your Calendar
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedCoach.calendarSync.map((cal) => (
                      <button
                        key={cal}
                        onClick={() => handleSyncCalendar(cal)}
                        className="px-3 py-2 bg-white border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 text-sm font-semibold"
                      >
                        {cal}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedCoach(null)}
                  className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (bookingDetails.date && bookingDetails.time) {
                      alert('Please select a calendar to sync!');
                    } else {
                      alert('Please select date and time first!');
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Court Listings */}
        {activeTab === 'courts' && filteredCourts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No courts found. Try a different location!</p>
          </div>
        )}

        {/* Login Modal */}
        {showLogin && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowLogin(false)}>
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-4">Sign Up Free</h2>
              <p className="text-gray-600 mb-6">Create a free account to save your favorite courts and get directions!</p>
              <button
                onClick={() => {
                  setUserTier('free');
                  setShowLogin(false);
                }}
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 mb-3"
              >
                Sign Up Free
              </button>
              <button
                onClick={() => {
                  setUserTier('premium');
                  setShowLogin(false);
                }}
                className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600"
              >
                Start Premium Trial
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
