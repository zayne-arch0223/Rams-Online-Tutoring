// src/components/tutors/TutorCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, DollarSign, BadgeCheck } from 'lucide-react';
import { Tutor } from '../../types';

interface TutorCardProps {
  tutor: Tutor;
}

export const TutorCard: React.FC<TutorCardProps> = ({ tutor }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img 
                src={tutor.avatar} 
                alt={tutor.name}
                className="h-16 w-16 rounded-full object-cover"
              />
              {tutor.badges.includes('Verified') && (
                <BadgeCheck className="absolute -bottom-1 -right-1 h-5 w-5 text-blue-500 bg-white rounded-full" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{tutor.name}</h3>
              <div className="flex items-center mt-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="ml-1 text-sm font-medium text-gray-900">{tutor.rating}</span>
                <span className="ml-1 text-sm text-gray-500">({tutor.reviews} reviews)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tutor.subjects.map(subject => (
            <span 
              key={subject}
              className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full"
            >
              {subject}
            </span>
          ))}
        </div>

        <p className="mt-4 text-sm text-gray-600 line-clamp-2">{tutor.bio}</p>

        <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 mr-1" />
            <span className="font-medium text-gray-900">${tutor.hourlyRate}</span>
            <span className="ml-1">/hour</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{tutor.availability}</span>
          </div>
        </div>

        <div className="mt-6 flex space-x-3">
          <Link 
            to={`/tutors/${tutor.id}`}
            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            View Profile
          </Link>
          <Link 
            to={`/book/${tutor.id}`}
            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
};