import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADIUS, SPACING, ThemeColors } from "../../constants/theme";
import { api } from "../../convex/_generated/api";
import { useTheme } from "../../lib/ThemeContext";
import { useEnsureUser } from "../../lib/useEnsureUser";

const { width } = Dimensions.get("window");
const GRID_GAP = 2;
const TILE = (width - GRID_GAP * 2) / 3;

export default function Profile() {
  const { isSignedIn, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleMode, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, mode]);
  const { user, isLoading } = useEnsureUser();
  const [activeTab, setActiveTab] = useState<"posts" | "bookmarks" | "settings">(
    "posts"
  );
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [fullName, setFullName] = useState("");

  const userStats = useQuery(
    api.users.getUserStats,
    user?._id ? { userId: user._id } : "skip"
  );
  const userPosts = useQuery(
    api.posts.getUserPosts,
    user?._id ? { userId: user._id, limit: 30 } : "skip"
  );
  const bookmarks = useQuery(
    api.bookmarks.getBookmarks,
    isSignedIn ? { limit: 30 } : "skip"
  );
  const userSettings = useQuery(
    api.settings.getUserSettings,
    isSignedIn ? {} : "skip"
  );

  const updateUser = useMutation(api.users.updateUser);
  const updateSettings = useMutation(api.settings.updateUserSettings);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const startEditing = () => {
    setFullName(user?.fullName || "");
    setBio(user?.bio || "");
    setEditing(true);
  };

  const saveProfile = async () => {
    if (!user) return;
    try {
      await updateUser({
        userId: user._id,
        fullName: fullName.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      setEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Could not update profile.");
    }
  };

  const renderPost = ({ item }: { item: any }) => (
    <View style={styles.postItem}>
      {item.images?.[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.postImage} />
      ) : (
        <View style={[styles.postImage, styles.textPostTile]}>
          <Text numberOfLines={4} style={styles.textPostPreview}>
            {item.content}
          </Text>
        </View>
      )}
    </View>
  );

  const renderBookmark = ({ item }: { item: any }) => (
    <View style={styles.postItem}>
      {item.post?.images?.[0] ? (
        <Image
          source={{ uri: item.post.images[0] }}
          style={styles.postImage}
        />
      ) : (
        <View style={[styles.postImage, styles.textPostTile]}>
          <Text numberOfLines={4} style={styles.textPostPreview}>
            {item.post?.content}
          </Text>
        </View>
      )}
    </View>
  );

  if (!isSignedIn) {
    return (
      <View style={styles.centered}>
        <Ionicons name="person-outline" size={56} color={colors.grey} />
        <Text style={styles.emptyTitle}>Please sign in</Text>
        <Text style={styles.emptySubtitle}>Sign in to view your profile</Text>
      </View>
    );
  }

  if (isLoading || !user) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.listScroll}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={[styles.profileHeader, { paddingTop: insets.top + 12 }]}>
          <View style={styles.profileInfo}>
            {user.profileImage ? (
              <Image
                source={{ uri: user.profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View style={[styles.profileImage, styles.avatarFallback]}>
                <Text style={styles.avatarInitial}>
                  {user.username[0].toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.userDetails}>
              <Text style={styles.username}>{user.username}</Text>
              {!!user.fullName && (
                <Text style={styles.fullName}>{user.fullName}</Text>
              )}
              <Text style={styles.bio}>{user.bio || "No bio yet"}</Text>
            </View>
          </View>

          {editing ? (
            <View style={styles.editForm}>
              <TextInput
                style={styles.editInput}
                placeholder="Full name"
                placeholderTextColor={colors.grey}
                value={fullName}
                onChangeText={setFullName}
              />
              <TextInput
                style={[styles.editInput, styles.bioInput]}
                placeholder="Bio"
                placeholderTextColor={colors.grey}
                value={bio}
                onChangeText={setBio}
                multiline
              />
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => setEditing(false)}
                >
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={saveProfile}
                >
                  <Text style={styles.primaryButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.editButton} onPress={startEditing}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats?.postsCount || 0}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {userStats?.followersCount || 0}
            </Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {userStats?.followingCount || 0}
            </Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          {(
            [
              ["posts", "grid-outline", "Posts"],
              ["bookmarks", "bookmark-outline", "Saved"],
              ["settings", "settings-outline", "Settings"],
            ] as const
          ).map(([key, icon, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.tab, activeTab === key && styles.activeTab]}
              onPress={() => setActiveTab(key)}
            >
              <Ionicons
                name={icon}
                size={18}
                color={activeTab === key ? colors.primaryDark : colors.grey}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === key && styles.activeTabText,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === "posts" && (
          <View style={styles.contentContainer}>
            {userPosts && userPosts.length > 0 ? (
              <FlatList
                data={userPosts}
                renderItem={renderPost}
                keyExtractor={(item) => item._id}
                numColumns={3}
                scrollEnabled={false}
              />
            ) : (
              <View style={styles.emptyContent}>
                <Ionicons name="camera-outline" size={42} color={colors.grey} />
                <Text style={styles.emptyContentTitle}>No posts yet</Text>
                <Text style={styles.emptyContentSubtitle}>
                  Share your first post to get started
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === "bookmarks" && (
          <View style={styles.contentContainer}>
            {bookmarks && bookmarks.length > 0 ? (
              <FlatList
                data={bookmarks}
                renderItem={renderBookmark}
                keyExtractor={(item) => item._id}
                numColumns={3}
                scrollEnabled={false}
              />
            ) : (
              <View style={styles.emptyContent}>
                <Ionicons
                  name="bookmark-outline"
                  size={42}
                  color={colors.grey}
                />
                <Text style={styles.emptyContentTitle}>No saved posts</Text>
                <Text style={styles.emptyContentSubtitle}>
                  Save posts you love by tapping the bookmark icon
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === "settings" && (
          <View style={styles.settingsContainer}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Ionicons
                  name={isDark ? "sunny-outline" : "moon-outline"}
                  size={22}
                  color={colors.text}
                />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Dark Mode</Text>
                  <Text style={styles.settingSubtitle}>
                    {isDark ? "On" : "Off"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.toggle, isDark && styles.toggleActive]}
                onPress={toggleMode}
              >
                <View
                  style={[
                    styles.toggleThumb,
                    isDark && styles.toggleThumbActive,
                  ]}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Ionicons name="moon-outline" size={22} color={colors.text} />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Quiet Mode</Text>
                  <Text style={styles.settingSubtitle}>
                    {userSettings?.quietMode ? "Enabled" : "Disabled"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggle,
                  userSettings?.quietMode && styles.toggleActive,
                ]}
                onPress={() =>
                  updateSettings({ quietMode: !userSettings?.quietMode })
                }
              >
                <View
                  style={[
                    styles.toggleThumb,
                    userSettings?.quietMode && styles.toggleThumbActive,
                  ]}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={colors.text}
                />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Push Notifications</Text>
                  <Text style={styles.settingSubtitle}>
                    {userSettings?.pushNotifications ? "Enabled" : "Disabled"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggle,
                  userSettings?.pushNotifications && styles.toggleActive,
                ]}
                onPress={() =>
                  updateSettings({
                    pushNotifications: !userSettings?.pushNotifications,
                  })
                }
              >
                <View
                  style={[
                    styles.toggleThumb,
                    userSettings?.pushNotifications && styles.toggleThumbActive,
                  ]}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.settingItem} onPress={handleSignOut}>
              <View style={styles.settingInfo}>
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={colors.error}
                />
                <Text style={[styles.settingTitle, { color: colors.error }]}>
                  Sign Out
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listScroll: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centered: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
      paddingHorizontal: 32,
    },
    loadingText: {
      marginTop: 10,
      color: colors.grey,
    },
    profileHeader: {
      backgroundColor: colors.surface,
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    profileInfo: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.lg,
    },
    profileImage: {
      width: 84,
      height: 84,
      borderRadius: 42,
      marginRight: SPACING.lg,
    },
    avatarFallback: {
      backgroundColor: colors.emptyIconBg,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarInitial: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.primaryDark,
    },
    userDetails: {
      flex: 1,
    },
    username: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 2,
    },
    fullName: {
      fontSize: 15,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    bio: {
      fontSize: 14,
      color: colors.grey,
      lineHeight: 20,
    },
    editButton: {
      backgroundColor: colors.surfaceLight,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: RADIUS.full,
      alignSelf: "flex-start",
    },
    editButtonText: {
      color: colors.text,
      fontWeight: "700",
      fontSize: 14,
    },
    editForm: {
      gap: SPACING.sm,
    },
    editInput: {
      backgroundColor: colors.surfaceLight,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACING.md,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.text,
    },
    bioInput: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    editActions: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    primaryButton: {
      backgroundColor: colors.primaryDark,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: RADIUS.full,
    },
    primaryButtonText: {
      color: colors.white,
      fontWeight: "700",
    },
    secondaryButton: {
      backgroundColor: colors.surfaceLight,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: RADIUS.full,
    },
    secondaryButtonText: {
      color: colors.text,
      fontWeight: "600",
    },
    statsContainer: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      paddingVertical: SPACING.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
    },
    statNumber: {
      fontSize: 18,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 2,
    },
    statLabel: {
      fontSize: 13,
      color: colors.grey,
    },
    tabContainer: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 14,
      gap: 6,
    },
    activeTab: {
      borderBottomWidth: 2,
      borderBottomColor: colors.primaryDark,
    },
    tabText: {
      fontSize: 13,
      color: colors.grey,
      fontWeight: "600",
    },
    activeTabText: {
      color: colors.primaryDark,
    },
    contentContainer: {
      backgroundColor: colors.surface,
      minHeight: 280,
    },
    postItem: {
      width: TILE,
      height: TILE,
      marginRight: GRID_GAP,
      marginBottom: GRID_GAP,
    },
    postImage: {
      width: "100%",
      height: "100%",
      backgroundColor: colors.surfaceLight,
    },
    textPostTile: {
      padding: 8,
      justifyContent: "center",
    },
    textPostPreview: {
      fontSize: 11,
      color: colors.textSecondary,
    },
    emptyContent: {
      alignItems: "center",
      paddingVertical: 60,
      paddingHorizontal: 32,
    },
    emptyContentTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      marginTop: 12,
      marginBottom: 6,
    },
    emptyContentSubtitle: {
      fontSize: 14,
      color: colors.grey,
      textAlign: "center",
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      marginTop: 12,
    },
    emptySubtitle: {
      fontSize: 15,
      color: colors.grey,
      textAlign: "center",
      marginTop: 6,
    },
    settingsContainer: {
      backgroundColor: colors.surface,
    },
    settingItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: SPACING.lg,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    settingInfo: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: 12,
    },
    settingText: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 15,
      color: colors.text,
      fontWeight: "600",
    },
    settingSubtitle: {
      fontSize: 13,
      color: colors.grey,
      marginTop: 2,
    },
    toggle: {
      width: 48,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.surfaceLight,
      justifyContent: "center",
      paddingHorizontal: 2,
    },
    toggleActive: {
      backgroundColor: colors.primaryDark,
    },
    toggleThumb: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.white,
      alignSelf: "flex-start",
    },
    toggleThumbActive: {
      alignSelf: "flex-end",
    },
  });
}
