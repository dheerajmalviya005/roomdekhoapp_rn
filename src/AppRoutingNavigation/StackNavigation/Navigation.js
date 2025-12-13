import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Splash from '../../SplashScreenComponent/Splash';
import LoginAuthentication from '../../AuthenticationComponent/LoginAuthentication';
import SignAuthentication from '../../AuthenticationComponent/SignUpAuthentication';
import RentalForgotPassword from '../../AuthenticationComponent/RentalForgotPassword'
import CreateNewPassword from '../../AuthenticationComponent/CreactNewPassword'
import BottomTab from '../../AppRoutingNavigation/BottomNavigation/BottomTabs'
import FeaturedListSeeAllScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/FeaturedListSeeAllScreen'
import PropertyDetailScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/PropertyDetailScreen'
import RenterBottomNavigation from '../../owner/RenterAppRouting/RenterBottomNavigation'
import DetailChatScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/DetailChatScreen'


import EditRoomScreen from '../../owner/RenterAllMainScreen/RentalCreateRoomComponent/EditRoomScreen'
import EditProfileScreen from '../../owner/RenterAllMainScreen/RenterProfileComponent/EditComponent/EditProfileScreen'
import ChangePasswordScreen from '../../owner/RenterAllMainScreen/RenterProfileComponent/EditComponent/ChangePasswordScreen'
import CreateTicketScreen from '../../owner/RenterAllMainScreen/RentalSupportComponent/SupportSubComponent/CreateTicketScreen'
import ChatScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/DetailChatScreen';
import NotificationScreen from '../../AllMainScreenComponents/Notifications/NotificationCenterScreen'
import CreateRoomScreen from '../../owner/RenterAllMainScreen/RentalCreateRoomComponent/CreateRoomScreen';
import AllPropertiesScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/AllPropertiesScreen';
const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Splash" component={Splash} />
                <Stack.Screen name="LoginAuthentication" component={LoginAuthentication} />
                <Stack.Screen name="SignAuthentication" component={SignAuthentication} />
                <Stack.Screen name="RentalForgotPassword" component={RentalForgotPassword} />
                <Stack.Screen name="CreateNewPassword" component={CreateNewPassword} />
                <Stack.Screen name="BottomTab" component={BottomTab} />
                <Stack.Screen name="FeaturedListSeeAllScreen" component={FeaturedListSeeAllScreen} />
                <Stack.Screen name="PropertyDetailScreen" component={PropertyDetailScreen} />
                <Stack.Screen name="DetailChatScreen" component={DetailChatScreen} initialParams={{}} />
                <Stack.Screen name="NotificationScreen" component={NotificationScreen} />


                {/* OWNER SIDE ROUTING  */}
                <Stack.Screen name="RenterBottomNavigation" component={RenterBottomNavigation} />
                <Stack.Screen name="EditRoomScreen" component={EditRoomScreen} />
                <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
                <Stack.Screen name="ChangePasswordScreen" component={ChangePasswordScreen} />
                <Stack.Screen name="CreateTicketScreen" component={CreateTicketScreen} />
                <Stack.Screen name="ChatScreen" component={ChatScreen} />
                <Stack.Screen name="CreateRoomScreen" component={CreateRoomScreen} />
                <Stack.Screen name="AllPropertiesScreen" component={AllPropertiesScreen} />

            </Stack.Navigator>
        </NavigationContainer>
    );
}
