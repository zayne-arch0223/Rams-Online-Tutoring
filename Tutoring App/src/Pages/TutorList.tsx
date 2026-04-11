// src/pages/TutorList.tsx
import React, { useState } from 'react';
import { Search, Filter, Star, Clock, DollarSign, ChevronDown } from 'lucide-react';
import { TutorCard } from '../components/tutors/TutorCard';
import { TutorFilter } from '../components/tutors/TutorFilter';

interface Tutor {
  id: string;
  name: string;
  avatar: string;
  subjects: string[];
  rating: number;
  reviews: number;
  hourlyRate: number;
  bio: string;
  availability: string;
  badges: string[];
}

const mockTutors: Tutor[] = [
  {
    id: '1',
    name: 'Dr. Sarah Johnson',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    subjects: ['Mathematics', 'Physics'],
    rating: 4.9,
    reviews: 127,
    hourlyRate: 45,
    bio: 'PhD in Mathematics with 10+ years of teaching experience. Specialized in calculus and linear algebra.',
    availability: 'Available today',
    badges: ['Top Rated', 'Verified'],
  },
  {
    id: '2',
    name: 'Prof. Michael Chen',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    subjects: ['Physics', 'Chemistry'],
    rating: 4.8,
    reviews: 89,
    hourlyRate: 50,
    bio: 'Physics professor with expertise in quantum mechanics and thermodynamics. Patient and thorough.',
    availability: 'Available tomorrow',
    badges: ['Expert'],
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    subjects: ['English Literature', 'Writing'],
    rating: 5.0,
    reviews: 64,
    hourlyRate: 35,
    bio: 'Published author and English teacher. Helps students improve writing skills and literary analysis.',
    availability: 'Available now',
    badges: ['Rising Star'],
  },
];

export const TutorList: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);

  const subjects = ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Programming'];

  const filteredTutors = mockTutors.filter(tutor => {
    const matchesSearch = tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tutor.subjects.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSubject = selectedSubject === 'All' || tutor.subjects.includes(selectedSubject);
    const matchesPrice = tutor.hourlyRate >= priceRange[0] && tutor.hourlyRate <= priceRange[1];
    return matchesSearch && matchesSubject && matchesPrice;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Find a Tutor</h1>
          <p className="mt-1 text-gray-500">Browse {mockTutors.length} expert tutors</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            <ChevronDown className={`h-4 w-4 ml-2 transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {showFilters && (
          <div className="pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <select 
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range: ${priceRange[0]} - ${priceRange[1]}
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full"
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTutors.map(tutor => (
          <TutorCard key={tutor.id} tutor={tutor} />
        ))}
      </div>

      {filteredTutors.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No tutors found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};