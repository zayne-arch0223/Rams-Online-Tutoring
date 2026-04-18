// server/src/services/ZoomService.ts
import axios from 'axios';

interface ZoomMeeting {
  id: string;
  join_url: string;
  start_url: string;
  password: string;
}

export class ZoomService {
  private static readonly API_BASE = 'https://api.zoom.us/v2';
  private static accessToken: string | null = null;
  private static tokenExpiry: Date | null = null;

  static async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    const response = await axios.post('https://zoom.us/oauth/token', null, {
      params: {
        grant_type: 'account_credentials',
        account_id: process.env.Vw2rLGcnQf2hdiyx5wBsCQ,
      },
      auth: {
        username: process.env.6mhi7nYRHS8N7tLGqT4lg!,
        password: process.RD8tvJ4s47mH2S79aTaeclARPWopicb5!,
      },
    });

    this.accessToken = response.data.access_token;
    this.tokenExpiry = new Date(Date.now() + response.data.expires_in * 1000);
    return this.accessToken;
  }

  static async createMeeting(
    topic: string,
    startTime: Date,
    duration: number,
    tutorEmail: string
  ): Promise<ZoomMeeting> {
    const token = await this.getAccessToken();
    
    const response = await axios.post(
      `${this.API_BASE}/users/${tutorEmail}/meetings`,
      {
        topic,
        type: 2, // Scheduled meeting
        start_time: startTime.toISOString(),
        duration,
        timezone: 'UTC',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: false,
          mute_upon_entry: true,
          waiting_room: true,
          breakout_room: {
            enable: true,
          },
          recording: {
            local_recording: true,
            cloud_recording: true,
          },
        },
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return response.data;
  }

  static async deleteMeeting(meetingId: string): Promise<void> {
    const token = await this.getAccessToken();
    await axios.delete(`${this.API_BASE}/meetings/${meetingId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
