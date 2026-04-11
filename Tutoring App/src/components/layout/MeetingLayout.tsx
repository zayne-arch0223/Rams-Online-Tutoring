// src/components/layout/MeetingLayout.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ZoomMtg } from '@zoomus/websdk';
import { Maximize2, Minimize2, MessageSquare, Users, Settings, PhoneOff } from 'lucide-react';

export const MeetingLayout: React.FC = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);

  useEffect(() => {
    const initMeeting = async () => {
      ZoomMtg.setZoomJSLib('https://source.zoom.us/2.18.2/lib', '/av');
      ZoomMtg.preLoadWasm();
      ZoomMtg.prepareWebSDK();
      
      const response = await fetch(`/api/meetings/${meetingId}/join`);
      const { signature, password } = await response.json();

      ZoomMtg.init({
        leaveUrl: window.location.origin + '/dashboard',
        isSupportAV: true,
        success: () => {
          ZoomMtg.join({
            meetingNumber: meetingId!,
            userName: 'Student',
            signature,
            sdkKey: process.env.REACT_APP_ZOOM_SDK_KEY!,
            passWord: password,
          });
        },
      });
    };

    initMeeting();

    return () => {
      ZoomMtg.leaveMeeting({});
    };
  }, [meetingId]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const endMeeting = () => {
    ZoomMtg.leaveMeeting({});
    navigate('/dashboard');
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <div className="bg-gray-800 text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-semibold">Math Tutoring Session</h1>
          <span className="px-2 py-1 bg-green-500 text-xs rounded-full">Live</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button onClick={() => setShowParticipants(!showParticipants)} className={`p-2 rounded-lg ${showParticipants ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>
            <Users className="h-5 w-5" />
          </button>
          
          <button onClick={() => setShowChat(!showChat)} className={`p-2 rounded-lg ${showChat ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>
            <MessageSquare className="h-5 w-5" />
          </button>
          
          <button onClick={toggleFullscreen} className="p-2 rounded-lg hover:bg-gray-700">
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>
          
          <button className="p-2 rounded-lg hover:bg-gray-700">
            <Settings className="h-5 w-5" />
          </button>
          
          <button onClick={endMeeting} className="p-2 rounded-lg bg-red-600 hover:bg-red-700 ml-4">
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <div id="zmmtg-root" className="w-full h-full" />
        </div>

        {(showChat || showParticipants) && (
          <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
            <div className="border-b border-gray-200 px-4 py-3">
              <h3 className="font-medium text-gray-900">
                {showChat ? 'Chat' : 'Participants'}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {showChat ? (
                <div className="space-y-4">
                  <div className="flex flex-col space-y-2">
                    <div className="bg-gray-100 rounded-lg p-3 max-w-[85%]">
                      <p className="text-sm text-gray-900">Hello! Ready to start?</p>
                      <span className="text-xs text-gray-500 mt-1">Tutor • 2:30 PM</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-sm font-medium text-indigo-600">T</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">Tutor (You)</p>
                    </div>
                    <span className="text-xs text-green-600">Host</span>
                  </div>
                </div>
              )}
            </div>

            {showChat && (
              <div className="border-t border-gray-200 p-4">
                <div className="flex space-x-2">
                  <input type="text" placeholder="Type a message..." className="flex-1 rounded-lg border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500" />
                  <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};