import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADIUS, SPACING, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../lib/ThemeContext";
import { api } from "../../convex/_generated/api";
import { useEnsureUser } from "../../lib/useEnsureUser";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 36) / 2;

export default function Bookmarks() {
  const { isSignedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, mode]);
  useEnsureUser();
  const [refreshing, setRefreshing] = React.useState(false);

  const bookmarks = useQuery(
    api.bookmarks.getBookmarks,
    isSignedIn ? { limit: 50 } : "skip"
  );

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const renderBookmark = ({ item }: { item: any }) => {
    if (!item.post) return null;
    const { post } = item;

    return (
      <View style={styles.card}>
        {post.images?.[0] ? (
          <Image
            source={{ uri: post.images[0] }}
            style={styles.cardImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.cardImage, styles.textCard]}>
            <Text numberOfLines={5} style={styles.textCardContent}>
              {post.content}
            </Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.username}>{post.author?.username}</Text>
          {!!post.content && (
            <Text style={styles.postText} numberOfLines={2}>
              {post.content}
            </Text>
          )}
          <View style={styles.statsRow}>
            <Ionicons name="heart" size={13} color={colors.grey} />
            <Text style={styles.statText}>{post.likesCount}</Text>
            <Ionicons
              name="bookmark"
              size={13}
              color={colors.primaryDark}
              style={{ marginLeft: 10 }}
            />
          </View>
        </View>
      </View>
    );
  };

  if (!isSignedIn) {
    return (
      <View style={styles.centered}>
        <Ionicons name="bookmark-outline" size={56} color={colors.grey} />
        <Text style={styles.emptyTitle}>Sign in to see bookmarks</Text>
      </View>
    );
  }

  if (bookmarks === undefined) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
        <Text style={styles.loadingText}>Loading bookmarks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.headerSubtitle}>
          {bookmarks.length} {bookmarks.length === 1 ? "post" : "posts"}
        </Text>
      </View>

      <FlatList
        data={bookmarks}
        renderItem={renderBookmark}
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
          bookmarks.length === 0 && styles.emptyList,
        ]}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="bookmark-outline"
                size={32}
                color={colors.primaryDark}
              />
            </View>
            <Text style={styles.emptyTitle}>No bookmarks yet</Text>
            <Text style={styles.emptySubtitle}>
              Save posts you love by tapping the bookmark icon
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
  listContent: {
    padding: SPACING.md,
    paddingBottom: 110,
  },
  listScroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyList: {
    flexGrow: 1,
  },
  row: {
    justifyContent: "space-between",
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardImage: {
    width: "100%",
    height: CARD_WIDTH,
    backgroundColor: colors.surfaceLight,
  },
  textCard: {
    padding: 12,
    justifyContent: "center",
  },
  textCardContent: {
    fontSize: 13,
    color: colors.greyDark,
    lineHeight: 18,
  },
  cardBody: {
    padding: SPACING.md,
  },
  username: {
    fontWeight: "700",
    fontSize: 13,
    color: colors.text,
    marginBottom: 4,
  },
  postText: {
    fontSize: 12,
    color: colors.greyDark,
    lineHeight: 16,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    marginLeft: 4,
    fontSize: 12,
    color: colors.grey,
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
