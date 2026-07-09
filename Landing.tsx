import { useState } from 'react';
import type { UserData } from '../App';

interface LandingProps {
  onSubmit: (data: UserData) => void;
}

export default function Landing({ onSubmit }: LandingProps) {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!dob) {
      setError('Please enter your date of birth');
      return;
    }
    setError('');
    onSubmit({ name: name.trim(), dob });
  };

  // Calculate days until next birthday
  const daysUntilBirthday = (() => {
    if (!dob) return null;
    const today = new Date();
    const bday = new Date(dob);
    const thisYear = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
    const next = thisYear < today ? new Date(today.getFullYear() + 1, bday.getMonth(), bday.getDate()) : thisYear;
    const diff = Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  })();

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-700 animate-gradient-shift" />

      {/* Floating balloons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute text-4xl md:text-5xl animate-float-slow"
            style={{
              left: `${(i * 8.3) % 100}%`,
              top: `${(i * 17) % 100}%`,
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${6 + (i % 4)}s`,
            }}
          >
            {['🎈', '🎉', '🎊', '🎁', '🎂', '✨', '🌟', '💖', '🎈', '🎉', '🎊', '✨'][i]}
          </div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10 border border-white/50">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3 animate-bounce-slow">🎂</div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              Happy Birthday!
            </h1>
            <p className="text-gray-600">Let's make your special day magical ✨</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                What's your name?
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-200 transition-all text-gray-800 bg-white"
                maxLength={30}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-200 transition-all text-gray-800 bg-white"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            {daysUntilBirthday !== null && (
              <div className="text-center text-sm text-purple-700 bg-purple-50 rounded-lg py-2 px-3">
                {daysUntilBirthday === 0 ? '🎉 Today is your special day!' : `🎈 ${daysUntilBirthday} day${daysUntilBirthday === 1 ? '' : 's'} until your next birthday!`}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Start Celebration 🎉
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-6">
            📸 We'll use your camera + face recognition so you can blow out candles by pursing your lips!
          </p>
        </div>
      </div>
    </div>
  );
}
