// src/services/zoomService.ts
import { ZoomClient } from '@zoomus/websdk';

const ZOOM_SDK_KEY = Process.env.REACT_APP_ZOOM_SDK_KEY || '';
const ZOOM_SDK_SECRET = Process.env.REACT_APP_ZOOM_SDK_SECRET || '';

export class Zoomservice {
    static async initializeMeeting(meetingNumber: string, userName: string, userEmail: string, passWord: string): Promise<void> {
ZoomMtg.setZoomJSLib('https://source.zoom.us/2.0.1/lib', '/av'); // Update to the latest version
ZoomMtg.preLoadWasm();
ZoomMtg.prepareJssdk();

ZoomMtg.init({
    leaveUrl: window.location.origin + '/dashboard',
    isSupportAV: true,
    success: () => {
        ZoomMtg.join({
            meetingNumber: meetingNumber,
            userName: userName,
            sdkKey: ZOOM_SDK_KEY,
            passWord: passWord,
            success: (res:any) => {
                console.log('Join meeting successfully', res);
            },
            error: (err:any) => {
                console.error('Failed to join meeting', err);
            }
        });
    },
    error: (err:any) => {
        console.error('Failed to initialize Zoom', err);
    }
});
    }

    static generateSignature(meetingNumber: string, role: number): string {
        // In production, you should done server-side for security
        const timestamp = new Date().getTime() - 30000;
        const msg = Buffer.from(ZOOM_SDK_KEY + meetingNumber + timestamp + role).toString('base64');
        const hash = require('crypto').createHmac('sha256', ZOOM_SDK_SECRET).update(msg).digest('base64');
        return Buffer.from(`${ZOOM_SDK_KEY}.${meetingNumber}.${timestamp}.${role}.${hash}`).toString('base64');
    }