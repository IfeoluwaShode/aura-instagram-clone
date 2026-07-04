import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADIUS, SPACING, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../lib/ThemeContext";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useEnsureUser } from "../../lib/useEnsureUser";

const { width } = Dimensions.get("window");
const TILE = (width - 4) / 3;

export default function Explore() {
  const { isSignedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, mode]);
  useEnsureUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"posts" | "users">("posts");

  const recentPosts = useQuery(
    api.posts.getRecentPosts,
    isSignedIn ? { limit: 30 } : "skip"
  );
  const posts = useQuery(
    api.posts.searchPosts,
    searchTerm.length >= 2 ? { searchTerm, limit: 30 } : "skip"
  );
  const users = useQuery(
    api.users.searchUsers,
    searchTerm.length >= 2 ? { searchTerm } : "skip"
  );
  const followSuggestions = useQuery(
    api.follows.getFollowSuggestions,
    isSignedIn ? { limit: 10 } : "skip"
  );
  const followUser = useMutation(api.follows.followUser);

  const handleFollow = async (userId: Id<"users">) => {
    try {
      await followUser({ userId });
    } catch (error) {
      console.error("Error following user:", error);
    }
  };

  const renderPost = ({ item }: { item: any }) => (
    <View style={styles.postItem}>
      {item.images?.[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.postImage} />
      ) : (
        <View style={[styles.postImage, styles.textTile]}>
          <Text numberOfLines={4} style={styles.textTileContent}>
            {item.content}
          </Text>
        </View>
      )}
      <View style={styles.postOverlay}>
        <View style={styles.postStats}>
          <Ionicons name="heart" size={12} color={colors.white} />
          <Text style={styles.statText}>{item.likesCount}</Text>
        </View>
      </View>
    </View>
  );

  const renderUser = ({ item }: { item: any }) => (
    <View style={styles.userItem}>
      {item.profileImage ? (
        <Image source={{ uri: item.profileImage }} style={styles.userAvatar} />
      ) : (
        <View style={[styles.userAvatar, styles.avatarFallback]}>
          <Text style={styles.avatarInitial}>
            {(item.username?.[0] || "A").toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.userInfo}>
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.userStats}>
          {item.followersCount} followers · {item.postsCount} posts
        </Text>
      </View>
      <TouchableOpacity
        style={styles.followButton}
        onPress={() => handleFollow(item._id)}
      >
        <Text style={styles.followButtonText}>Follow</Text>
      </TouchableOpacity>
    </View>
  );

  if (!isSignedIn) {
    return (
      <View style={styles.centered}>
        <Ionicons name="search-outline" size={56} color={colors.grey} />
        <Text style={styles.emptyTitle}>Sign in to explore</Text>
        <Text style={styles.emptySubtitle}>
          Discover people and posts from the community
        </Text>
      </View>
    );
  }

  const showSearchResults = searchTerm.length >= 2;
  const gridData = showSearchResults ? posts : recentPosts;

  return (
    <View style={styles.container}>
      <View style={[styles.searchHeader, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Explore</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={colors.grey} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search posts or people"
            placeholderTextColor={colors.grey}
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCapitalize="none"
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm("")}>
              <Ionicons name="close-circle" size={18} color={colors.grey} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showSearchResults && (
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "posts" && styles.activeTab]}
            onPress={() => setActiveTab("posts")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "posts" && styles.activeTabText,
              ]}
            >
              Posts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "users" && styles.activeTab]}
            onPress={() => setActiveTab("users")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "users" && styles.activeTabText,
              ]}
            >
              People
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {!showSearchResults ? (
        <FlatList
          data={gridData}
          renderItem={renderPost}
          keyExtractor={(item) => item._id}
          numColumns={3}
          showsVerticalScrollIndicator={false}
          style={styles.listScroll}
          contentContainerStyle={styles.gridContent}
          ListHeaderComponent={
            <View style={styles.suggestionsBlock}>
              <Text style={styles.sectionTitle}>Suggested for you</Text>
              {followSuggestions === undefined ? (
                <ActivityIndicator color={colors.primaryDark} />
              ) : followSuggestions.length > 0 ? (
                followSuggestions.map((item) => (
                  <View key={item._id}>{renderUser({ item })}</View>
                ))
              ) : (
                <Text style={styles.mutedText}>No suggestions yet</Text>
              )}
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
                Recent posts
              </Text>
            </View>
          }
          ListEmptyComponent={
            gridData === undefined ? (
              <ActivityIndicator
                style={{ marginTop: 24 }}
                color={colors.primaryDark}
              />
            ) : (
              <Text style={styles.mutedText}>No posts to explore yet</Text>
            )
          }
        />
      ) : activeTab === "posts" ? (
        posts === undefined ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primaryDark} />
          </View>
        ) : (
          <FlatList
            data={posts}
            renderItem={renderPost}
            keyExtractor={(item) => item._id}
            numColumns={3}
            style={styles.listScroll}
            contentContainerStyle={styles.gridContent}
            ListEmptyComponent={
              <Text style={styles.mutedText}>No posts found</Text>
            }
          />
        )
      ) : users === undefined ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primaryDark} />
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUser}
          keyExtractor={(item) => item._id}
          style={styles.listScroll}
          contentContainerStyle={styles.usersList}
          ListEmptyComponent={
            <Text style={styles.mutedText}>No people found</Text>
          }
        />
      )}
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
  searchHeader: {
    backgroundColor: colors.surface,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    marginBottom: SPACING.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primaryDark,
  },
  tabText: {
    fontSize: 15,
    color: colors.grey,
    fontWeight: "600",
  },
  activeTabText: {
    color: colors.primaryDark,
  },
  suggestionsBlock: {
    backgroundColor: colors.surface,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginBottom: SPACING.md,
  },
  gridContent: {
    paddingBottom: 110,
  },
  listScroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  postItem: {
    width: TILE,
    height: TILE,
    marginRight: 2,
    marginBottom: 2,
    position: "relative",
  },
  postImage: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.surfaceLight,
  },
  textTile: {
    padding: 8,
    justifyContent: "center",
  },
  textTileContent: {
    fontSize: 11,
    color: colors.greyDark,
  },
  postOverlay: {
    position: "absolute",
    bottom: 6,
    left: 6,
  },
  postStats: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.overlay,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  statText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },
  usersList: {
    padding: SPACING.lg,
    paddingBottom: 110,
    backgroundColor: colors.surface,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: SPACING.md,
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
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  userStats: {
    fontSize: 13,
    color: colors.grey,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  followButtonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
  mutedText: {
    textAlign: "center",
    color: colors.grey,
    marginTop: 16,
    paddingHorizontal: 24,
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
  });
}
