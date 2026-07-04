import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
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
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useTheme } from "../../lib/ThemeContext";
import { useEnsureUser } from "../../lib/useEnsureUser";

const { width } = Dimensions.get("window");

function formatTimeAgo(timestamp: number) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(timestamp).toLocaleDateString();
}

export default function HomeFeed() {
  const { isSignedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleMode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, isDark]);
  const { isLoading: userLoading } = useEnsureUser();
  const [refreshing, setRefreshing] = React.useState(false);

  const feed = useQuery(api.posts.getFeed, isSignedIn ? { limit: 20 } : "skip");
  const likePost = useMutation(api.likes.likePost);
  const unlikePost = useMutation(api.likes.unlikePost);
  const bookmarkPost = useMutation(api.bookmarks.bookmarkPost);
  const unbookmarkPost = useMutation(api.bookmarks.unbookmarkPost);
  const followUser = useMutation(api.follows.followUser);
  const unfollowUser = useMutation(api.follows.unfollowUser);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleLike = async (postId: Id<"posts">, isLiked: boolean) => {
    try {
      if (isLiked) await unlikePost({ postId });
      else await likePost({ postId });
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const handleBookmark = async (postId: Id<"posts">, isBookmarked: boolean) => {
    try {
      if (isBookmarked) await unbookmarkPost({ postId });
      else await bookmarkPost({ postId });
    } catch (error) {
      console.error("Error toggling bookmark:", error);
    }
  };

  const handleFollow = async (userId: Id<"users">, isFollowing: boolean) => {
    try {
      if (isFollowing) await unfollowUser({ userId });
      else await followUser({ userId });
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  const renderPost = ({ item }: { item: any }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          {item.author?.profileImage ? (
            <Image
              source={{ uri: item.author.profileImage }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {(item.author?.username?.[0] || "A").toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.userDetails}>
            <Text style={styles.username}>{item.author?.username}</Text>
            {!!item.location && (
              <Text style={styles.location}>{item.location}</Text>
            )}
          </View>
        </View>
        {!item.isOwnPost && (
          <TouchableOpacity
            style={[
              styles.followChip,
              item.isFollowing && styles.followingChip,
            ]}
            onPress={() => handleFollow(item.authorId, item.isFollowing)}
          >
            <Text
              style={[
                styles.followChipText,
                item.isFollowing && styles.followingChipText,
              ]}
            >
              {item.isFollowing ? "Following" : "Follow"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {item.images?.length > 0 && (
        <Image
          source={{ uri: item.images[0] }}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      <View style={styles.postActions}>
        <View style={styles.leftActions}>
          <TouchableOpacity
            onPress={() => handleLike(item._id, item.isLiked)}
            style={styles.actionButton}
          >
            <Ionicons
              name={item.isLiked ? "heart" : "heart-outline"}
              size={26}
              color={item.isLiked ? colors.error : colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="paper-plane-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => handleBookmark(item._id, item.isBookmarked)}
        >
          <Ionicons
            name={item.isBookmarked ? "bookmark" : "bookmark-outline"}
            size={24}
            color={item.isBookmarked ? colors.primaryDark : colors.text}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.postContent}>
        <Text style={styles.likesCount}>
          {item.likesCount} {item.likesCount === 1 ? "like" : "likes"}
        </Text>
        {!!item.content && (
          <Text style={styles.postText}>
            <Text style={styles.username}>{item.author?.username} </Text>
            {item.content}
          </Text>
        )}
        {item.commentsCount > 0 && (
          <Text style={styles.viewComments}>
            View all {item.commentsCount} comments
          </Text>
        )}
        <Text style={styles.postTime}>{formatTimeAgo(item.createdAt)}</Text>
      </View>
    </View>
  );

  if (userLoading || feed === undefined) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
        <Text style={styles.loadingText}>Loading your feed...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.brand}>aura</Text>
        </View>
        <TouchableOpacity
          onPress={toggleMode}
          style={styles.themeButton}
          accessibilityLabel="Toggle dark mode"
        >
          <Ionicons
            name={isDark ? "sunny-outline" : "moon-outline"}
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={feed}
        renderItem={renderPost}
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
          styles.feedContainer,
          feed.length === 0 && styles.emptyList,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="leaf-outline"
                size={36}
                color={colors.primaryDark}
              />
            </View>
            <Text style={styles.emptyTitle}>Your feed is quiet</Text>
            <Text style={styles.emptySubtitle}>
              Create a post or follow people in Explore to see updates here.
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
    header: {
      backgroundColor: colors.surface,
      paddingHorizontal: SPACING.lg,
      paddingBottom: SPACING.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    brand: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.primaryDark,
      letterSpacing: -0.5,
      textTransform: "lowercase",
    },
    themeButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surfaceLight,
      alignItems: "center",
      justifyContent: "center",
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
    loadingText: {
      marginTop: 10,
      color: colors.grey,
      fontSize: 15,
    },
    feedContainer: {
      paddingTop: SPACING.sm,
      paddingBottom: 110,
    },
    listScroll: {
      flex: 1,
      backgroundColor: colors.background,
    },
    emptyList: {
      flexGrow: 1,
    },
    postCard: {
      backgroundColor: colors.surface,
      marginHorizontal: SPACING.md,
      marginBottom: SPACING.md,
      borderRadius: RADIUS.lg,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    postHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: SPACING.md,
    },
    userInfo: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    profileImage: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: SPACING.md,
    },
    avatarFallback: {
      backgroundColor: colors.emptyIconBg,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarInitial: {
      fontWeight: "700",
      color: colors.primaryDark,
    },
    userDetails: {
      flex: 1,
    },
    username: {
      fontWeight: "700",
      fontSize: 14,
      color: colors.text,
    },
    location: {
      fontSize: 12,
      color: colors.grey,
      marginTop: 1,
    },
    followChip: {
      backgroundColor: colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: RADIUS.full,
    },
    followingChip: {
      backgroundColor: colors.surfaceLight,
    },
    followChipText: {
      color: colors.black,
      fontWeight: "700",
      fontSize: 12,
    },
    followingChipText: {
      color: colors.textSecondary,
    },
    postImage: {
      width: "100%",
      height: width - SPACING.md * 2,
      backgroundColor: colors.surfaceLight,
    },
    postActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.md,
    },
    leftActions: {
      flexDirection: "row",
      alignItems: "center",
    },
    actionButton: {
      marginRight: 16,
    },
    postContent: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
    },
    likesCount: {
      fontWeight: "700",
      fontSize: 14,
      color: colors.text,
      marginBottom: 4,
    },
    postText: {
      fontSize: 14,
      color: colors.text,
      lineHeight: 20,
      marginBottom: 4,
    },
    viewComments: {
      fontSize: 14,
      color: colors.grey,
      marginBottom: 4,
    },
    postTime: {
      fontSize: 12,
      color: colors.grey,
      marginTop: 2,
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 40,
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
