// src/pages/Dashboard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Video, 
  Star, 
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    { name: 'Upcoming Sessions', value: '3', icon: Calendar, color: 'bg-blue-500' },
    { name: 'Hours Learned', value: '24', icon: Clock, color: 'bg-green-500' },
    { name: 'Completed Sessions', value: '12', icon: Video, color: 'bg-purple-500' },
    { name: 'Average Rating', value: '4.8', icon: Star, color: 'bg-yellow-500' },
  ];

  const upcomingSessions = [
    {
      id: '1',
      subject: 'Advanced Calculus',
      tutor: 'Dr. Sarah Johnson',
      date: 'Today, 3:00 PM',
      duration: '60 min',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    },
    {
      id: '2',
      subject: 'Physics - Mechanics',
      tutor: 'Prof. Michael Chen',
      date: 'Tomorrow, 10:00 AM',
      duration: '90 min',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="mt-2 text-gray-600">
          You have 2 upcoming sessions this week. Keep up the great work!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden rounded-xl shadow-sm">
            <div className="p-5">
              <div className="flex items-center">
                <div className={`flex-shrink-0 rounded-md ${stat.color} p-3`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                    <dd className="text-2xl font-semibold text-gray-900">{stat.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Sessions</h2>
          <Link to="/sessions" className="text-sm text-indigo-600 hover:text-indigo-500 flex items-center">
            View all <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </div>

        <div className="divide-y divide-gray-200">
          {upcomingSessions.map((session) => (
            <div key={session.id} className="px-6 py-4 flex items-center hover:bg-gray-50 transition-colors">
              <img src={session.image} alt={session.tutor} className="h-12 w-12 rounded-full object-cover" />
              <div className="ml-4 flex-1">
                <h3 className="text-sm font-medium text-gray-900">{session.subject}</h3>
                <p className="text-sm text-gray-500">{session.tutor}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{session.date}</p>
                <p className="text-sm text-gray-500">{session.duration}</p>
              </div>
              <Link to={`/meeting/${session.id}`} className="ml-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700">
                Join
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold">Find a Tutor</h3>
          <p className="mt-2 text-indigo-100">Browse our expert tutors and book your next session.</p>
          <Link to="/tutors" className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-indigo-600 bg-white hover:bg-indigo-50">
            Browse Tutors
          </Link>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold">Progress Report</h3>
          <p className="mt-2 text-green-100">View your learning statistics and achievements.</p>
          <button className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-green-600 bg-white hover:bg-green-50">
            View Report
          </button>
        </div>
      </div>
    </div>
  );
};