import {useSelector} from 'react-redux';
import {LeaveModeAction} from '../Auth/SessionGate';
import React, { useState } from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  ImageBackground,
} from 'react-native';

import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';

import { useNavigation, useRoute } from '@react-navigation/native';

import GlassView from '../Components/GlassView.jsx';
import {
  UnreadBadge,
  useUnreadNotifications,
} from '../Notifications/UnreadNotifications';

const links = [
  {
    name: 'Dashboard',
    path: 'Manager-dashboard',
    icon: 'house',
  },
  {
    name: 'My Profile',
    path: 'my-profile',
    icon: 'user',
  },
  {
    name: 'Team Member',
    path: 'team-member',
    icon: 'users',
  },
  {
    name: 'Team Attendence',
    path: 'attendence',
    icon: 'calendar-check',
  },
  {
    name: 'Team Leave',
    path: 'leave',
    icon: 'calendar-days',
  },
  {
    name: 'Tasks',
    path: 'my-tasks',
    icon: 'list-check',
  },
  {
    name: 'Notifications',
    path: 'notification',
    icon: 'bell',
  },
  { name: 'Announcements', path: 'announcements', icon: 'bullhorn' },
  {
    name: 'Apply Leave',
    path: 'apply-leave',
    icon: 'calendar-days',
  },
];

const SideBar = () => {

  const navigation = useNavigation();
  const leaveMode = useSelector(state => state.user.mode === 'LEAVE');
  const visibleLinks = leaveMode
    ? links.filter(link => ['my-profile', 'apply-leave'].includes(link.path))
    : links;
  const route = useRoute(); 
  const { unread } = useUnreadNotifications();

  const [isOpen, setIsOpen] = useState(false);

  const handleNavigation = path => {
    setIsOpen(false);
    navigation.navigate(path);
  };

  return (
    <>
      {/* Mobile Navbar */}

      <GlassView blur="xl" className="bg-white/5  border-b border-slate-700 ">
        <View className="flex-row items-center justify-between px-3 py-2 ">
          <TouchableOpacity onPress={() => setIsOpen(true)} className="p-2">
            <FontAwesome6
              name="bars"
              size={25}
              color="#ffffff"
              iconStyle="solid"
            />
          </TouchableOpacity>

          {leaveMode ? (
            <LeaveModeAction />
          ) : (
            <TouchableOpacity
              onPress={() => handleNavigation('notification')}
              className="p-2"
              accessibilityLabel={
                unread ? `Notifications, ${unread} unread` : 'Notifications'
              }
            >
              <FontAwesome6
                name="bell"
                size={25}
                color="#60a5fa"
                iconStyle="solid"
              />
              <View className="absolute -right-1 -top-1">
                <UnreadBadge count={unread} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </GlassView>

      {/* Sidebar Modal */}

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="none"
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalContainer}>
          {/* Outside Area */}

          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setIsOpen(false)}
          />

          {/* Sidebar */}

          {/* <View style={styles.sidebar}> */}
          <ImageBackground
            source={require('../assets/ManagerMobile.jpg')}
            resizeMode="cover"
            className=""
            style={styles.sidebar}
            
          >
            {/* Logo and Close Button */}

            <View className="flex-row items-center justify-end mb-5 mt-10">
              {/* <Image
                source={require('../assets/ManagerLogo.png')}
                style={styles.sidebarLogo}
                resizeMode="contain"
              /> */}

              <TouchableOpacity onPress={() => setIsOpen(false)} className="">
                <FontAwesome6
                  name="xmark"
                  size={28}
                  color="#ffffff"
                  iconStyle="solid"
                />
              </TouchableOpacity>
            </View>

            {/* Navigation Links */}

            <ScrollView
              style={{ flex: 1 }} 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.linksContainer}
            >
              {visibleLinks.map(({ name, path, icon }) => {
                const isActive = route.name === path;

                return (
                  <TouchableOpacity
                    key={path}
                    activeOpacity={0.8}
                    onPress={() => handleNavigation(path)}
                    style={[styles.navLink, isActive && styles.activeLink]}
                  >
                    <FontAwesome6
                      name={icon}
                      size={22}
                      color="#d1d5db"
                      iconStyle="solid"
                    />

                    <Text
                      className="text-gray-300 text-lg font-semibold"
                      style={{ flex: 1 }}
                    >
                      {name}
                    </Text>
                    {path === 'notification' && <UnreadBadge count={unread} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Sidebar Footer */}

            <GlassView
              blur="xl"
              className="bg-white/5 rounded-xl px-3 py-3 mt-3"
            >
              <View className="flex-row items-center gap-4">
                <FontAwesome6
                  name="headset"
                  size={25}
                  color="#ffffff"
                  iconStyle="solid"
                />

                <View className="flex-1">
                  <Text className="text-white text-lg">Need Help ?</Text>

                  <Text className="text-white text-lg">Contact HR</Text>
                </View>
              </View>
            </GlassView>

            {/* </View> */}
          </ImageBackground>
        </View>
      </Modal>
      {/* </ImageBackground> */}
    </>
  );
};

const styles = StyleSheet.create({
  navbarLogo: {
    width: 145,
    height: 45,
    borderRadius: 10,
  },

  modalContainer: {
    
    flex: 1,
    flexDirection: 'row',
    width:'445'
    
  },

  sidebar: {
    width: '75%',
   
    height: '100%',
    
   
    
    
  },

  sidebarLogo: {
    flex: 1,
    height: 50,

    borderRadius: 18,
  },

  linksContainer: {
    gap: 12,
    paddingBottom: 10,
  },

  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },

  activeLink: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    width:"74%"
  },
});

export default SideBar;
