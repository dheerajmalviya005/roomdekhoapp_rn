import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet, StatusBar, Dimensions } from 'react-native';
import { getStoredUserPayload } from '../services/authService';

const { width: SW, height: SH } = Dimensions.get('window');
const IMG = require('../Assets/Images/Blue & Green Modern Property Logo.png');

export default function Splash({ navigation }) {
  const [size, setSize] = useState({ w: 200, h: 200 });

  useEffect(() => {
    const { width: iw, height: ih } = Image.resolveAssetSource(IMG);
    const maxW = SW * 0.9;
    const maxH = SH * 0.9;
    const scale = Math.min(1, Math.min(maxW / iw, maxH / ih));
    setSize({ w: Math.round(iw * scale), h: Math.round(ih * scale) });
  }, []);

  useEffect(() => {
    let isActive = true;

    const boot = async () => {
      try {
        await new Promise((r) => setTimeout(r, 800));

        let payload = await getStoredUserPayload();

        if (!payload) {
          if (isActive) navigation.replace('RenterBottomNavigation');
          return;
        }

        const role = String(payload?.role || '').toUpperCase();
        console.log('Role from stored token:', role);

        if (!role) {
          if (isActive) navigation.replace('RenterBottomNavigation');
          return;
        }

        if (role === 'TENANT') {
          if (isActive) navigation.replace('BottomTab');
        } else if (role === 'OWNER') {
          if (isActive) navigation.replace('RenterBottomNavigation');
        } else {
          if (isActive) navigation.replace('RenterBottomNavigation', {
            error: 'Access role not assigned. Please contact support.',
          });
        }
      } catch (err) {
        console.log('Splash boot error:', err);
        if (isActive) navigation.replace('RenterBottomNavigation');
      }
    };

    boot();
    return () => { isActive = false; };
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Image
        source={IMG}
        style={[styles.img, { width: size.w, height: size.h }]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {},
});
