import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADIUS, SPACING, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../lib/ThemeContext";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useEnsureUser } from "../../lib/useEnsureUser";

function formatTimeAgo(timestamp: number) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function Notifications() {
  const { isSignedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, mode]);
  useEnsureUser();
  const [refreshing, setRefreshing] = React.useState(false);

  const notifications = useQuery(
    api.notifications.getNotifications,
    isSignedIn ? { limit: 50 } : "skip"
  );
  const unreadCount = useQuery(
    api.notifications.getUnreadCount,
    isSignedIn ? {} : "skip"
  );
  const markAsRead = useMutation(api.notifications.markNotificationAsRead);
  const markAllAsRead = useMutation(
    api.notifications.markAllNotificationsAsRead
  );

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleMarkAsRead = async (notificationId: Id<"notifications">) => {
    try {
      await markAsRead({ notificationId });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead({});
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like":
        return "heart";
      case "comment":
        return "chatbubble";
      case "follow":
        return "person-add";
      case "mention":
        return "at";
      case "collaboration_request":
        return "people";
      default:
        return "notifications";
    }
  };

  const getNotificationText = (notification: any) => {
    const { type, fromUser } = notification;
    const name = fromUser?.username || "Someone";

    switch (type) {
      case "like":
        return `${name} liked your post`;
      case "comment":
        return `${name} commented on your post`;
      case "follow":
        return `${name} started following you`;
      case "mention":
        return `${name} mentioned you`;
      case "collaboration_request":
        return `${name} wants to collaborate`;
      default:
        return "New notification";
    }
  };

  const renderNotification = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.notificationRow, !item.isRead && styles.unreadRow]}
      onPress={() => handleMarkAsRead(item._id)}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.iconContainer,
          !item.isRead && styles.iconContainerActive,
        ]}
      >
        <Ionicons
          name={getNotificationIcon(item.type) as any}
          size={18}
          color={!item.isRead ? colors.primaryDark : colors.grey}
        />
      </View>

      <View style={styles.notificationText}>
        <Text
          style={[styles.notificationTitle, !item.isRead && styles.unreadText]}
        >
          {getNotificationText(item)}
        </Text>
        <Text style={styles.notificationTime}>
          {formatTimeAgo(item.createdAt)}
        </Text>
      </View>

      {item.fromUser?.profileImage ? (
        <Image
          source={{ uri: item.fromUser.profileImage }}
          style={styles.avatar}
        />
      ) : item.post?.images?.[0] ? (
        <Image
          source={{ uri: item.post.images[0] }}
          style={styles.postThumbnail}
        />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={styles.avatarInitial}>
            {(item.fromUser?.username?.[0] || "A").toUpperCase()}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (!isSignedIn) {
    return (
      <View style={styles.centered}>
        <Ionicons name="notifications-outline" size={56} color={colors.grey} />
        <Text style={styles.emptyTitle}>Sign in to see notifications</Text>
      </View>
    );
  }

  if (notifications === undefined) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={styles.headerTitle}>Notifications</Text>
          {!!unreadCount && unreadCount > 0 && (
            <Text style={styles.headerSubtitle}>{unreadCount} unread</Text>
          )}
        </View>
        {!!unreadCount && unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllAsRead}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item._id}
        style={styles.listScroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primaryDark}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          notifications.length === 0 && styles.emptyList,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="notifications-outline"
                size={32}
                color={colors.primaryDark}
              />
            </View>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptySubtitle}>
              When people interact with your posts, you&apos;ll see it here
            </Text>
          </View>
        }
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  container: {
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.grey,
    marginTop: 2,
  },
  markAllText: {
    fontSize: 14,
    color: colors.primaryDark,
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 110,
  },
  listScroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyList: {
    flexGrow: 1,
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  unreadRow: {
    backgroundColor: colors.unreadBg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },
  iconContainerActive: {
    backgroundColor: colors.emptyIconBg,
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  unreadText: {
    fontWeight: "700",
  },
  notificationTime: {
    fontSize: 12,
    color: colors.grey,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginLeft: SPACING.md,
  },
  avatarFallback: {
    backgroundColor: colors.emptyIconBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontWeight: "800",
    color: colors.primaryDark,
  },
  postThumbnail: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    marginLeft: SPACING.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.emptyIconBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.grey,
    textAlign: "center",
    lineHeight: 22,
  },
  });
}
