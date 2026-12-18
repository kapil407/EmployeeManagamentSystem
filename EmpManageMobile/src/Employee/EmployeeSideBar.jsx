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
import {
  UnreadBadge,
  useUnreadNotifications,
} from '../Notifications/UnreadNotifications';

const links = [
  {
    name: 'Dashboard',
    path: 'Employee-dashboard',
    icon: 'house',
  },
  {
    name: 'My Profile',
    path: 'my-profile',
    icon: 'user',
  },
  {
    name: 'Attendence',
    path: 'my-attendence',
    icon: 'calendar-check',
  },
  {
    name: 'Apply Leave',
    path: 'apply-leave',
    icon: 'calendar-days',
  },
  {
    name: 'My Salary',
    path: 'salary',
    icon: 'wallet',
  },
  {
    name: 'My Tasks',
    path: 'my-tasks',
    icon: 'list-check',
  },
  {
    name: 'Notifications',
    path: 'notification',
    icon: 'bell',
  },
  { name: 'Announcements', path: 'announcements', icon: 'bullhorn' },
];

const EmployeeSideBar = () => {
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

      <View className="flex-row items-center justify-between bg-white/5 border-b border-slate-700 px-4 py-2 mt-10">
        <TouchableOpacity
          onPress={() => setIsOpen(true)}
          accessibilityLabel="Open menu"
        >
          <FontAwesome6
            name="bars"
            iconStyle="solid"
            size={24}
            color="#ffffff"
          />
        </TouchableOpacity>

        {leaveMode ? (
          <LeaveModeAction />
        ) : (
          <TouchableOpacity
            onPress={() => handleNavigation('notification')}
            accessibilityLabel={
              unread ? `Notifications, ${unread} unread` : 'Notifications'
            }
          >
            <FontAwesome6
              name="bell"
              iconStyle="solid"
              size={23}
              color="#ffffff"
            />
            <View className="absolute -right-2 -top-2">
              <UnreadBadge count={unread} />
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Sidebar Modal */}

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalContainer}>
          {/* Outside Overlay */}

          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setIsOpen(false)}
          />

          {/* Sidebar */}
          <ImageBackground
            source={require('../assets/empProfile1.png')}
            resizeMode="cover"
            className=" bg-center object-cover"
          >
            <View style={styles.sidebar}>
              {/* Logo and Close Button */}

              <View className="flex-row items-center justify-between mb-6 mt-8">
                <Image
                  source={require('../assets/ManagerLogo.png')}
                  resizeMode="contain"
                  style={styles.sidebarLogo}
                />

                <TouchableOpacity
                  onPress={() => setIsOpen(false)}
                  accessibilityLabel="Close menu"
                  className="cursor-pointer"
                >
                  <FontAwesome6
                    name="xmark"
                    iconStyle="solid"
                    size={32}
                    color="#ffffff"
                  />
                </TouchableOpacity>
              </View>

              {/* Navigation Links */}

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.linksContainer}
              >
                {visibleLinks.map(({ name, path, icon }) => {
                  const isActive = route.name === path;

                  return (
                    <TouchableOpacity
                      key={path}
                      onPress={() => handleNavigation(path)}
                      style={[styles.navLink, isActive && styles.activeLink]}
                    >
                      <FontAwesome6
                        name={icon}
                        iconStyle="solid"
                        size={23}
                        color="#ffffff"
                      />

                      <Text className="flex-1 text-white text-lg font-semibold">
                        {name}
                      </Text>
                      {path === 'notification' && (
                        <UnreadBadge count={unread} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Footer */}

              <View style={styles.footer}>
                <FontAwesome6
                  name="headset"
                  iconStyle="solid"
                  size={26}
                  color="#6b7280"
                />

                <View>
                  <Text className="text-gray-500 font-bold text-lg">
                    Need Help ?
                  </Text>

                  <Text className="text-gray-500 font-bold">
                    Contact Manager
                  </Text>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  navbarLogo: {
    width: 150,
    height: 45,
  },

  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },

  sidebar: {
    width: '100%',

    height: '100%',

    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 5,
    paddingVertical: 16,
  },

  sidebarLogo: {
    width: 180,
    height: 55,
  },

  linksContainer: {
    gap: 20,
    paddingBottom: 16,
  },

  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },

  activeLink: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: 46,
    marginTop:10
  },
});

export default EmployeeSideBar;
