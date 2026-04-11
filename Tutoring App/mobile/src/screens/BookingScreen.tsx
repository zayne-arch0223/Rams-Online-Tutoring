// mobile/src/screens/BookingScreen.tsx
import React, { useState } from 'react';
import { View, Text, Button, Alert} from 'react-native';
import { WebView } from 'react-native-webview';
import { useStripe } from '@stripe/stripe-react-native';

export const BookingScreen: React.FC<{ route: any }> = ({ route }) => {
    const { tutorId, amount } = route.params;
    const { initPaymentSheet, presentPaymentSheet } = useStripe();
    const [loaading, setLoading] = useState(false);

    const initializePayment = async () => {
        setLoading(true);

        //Fetch payment intent from backened
        const response = await fetch('${API_URL}/payment/create-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tutorId, amount }),
        });
        const { clientSecret } = await response.json();

        const { error } = await initPaymentSheet({ paymentIntentClientSecret: clientSecret, merchantDisplayName: 'TutorConnect' }); 
        if (error) { Alert.alert('Error', error.message); } else { openPaymentSheet(); }
        setLoading(false);
    };

    const openPaymentSheet = async () => {
        const { error } = await presentPaymentSheet();
        if (error) { Alert.alert('Error: ${error.code}', error.message); 
        } else { Alert.alert('Success', 'Payment confirmed!');
            //Navigate to meeting or confirmation screen
        }
    };

    return ( 
        <view> <Text>Book Session</Text>
        <Text>Amount: ${amount}</Text>
        <Button title="Pay Now" onPress={initializePayment} disabled={loading} />
        </view>
    );
};