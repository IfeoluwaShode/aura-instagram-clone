import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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
import { uploadImageToConvex } from "../../lib/uploadImage";
import { useEnsureUser } from "../../lib/useEnsureUser";

export default function CreatePost() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, mode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors, mode]);
  const { user } = useEnsureUser();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [scheduledFor, setScheduledFor] = useState<Date | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState("");

  const createPost = useMutation(api.posts.createPost);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newImages = result.assets.map((asset) => asset.uri);
      setImages((prev) => [...prev, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const submitPost = async (isDraft: boolean) => {
    if (!content.trim() && images.length === 0) {
      Alert.alert("Add something", "Write a caption or add a photo first.");
      return;
    }

    if (!user) {
      Alert.alert("Almost ready", "Your account is still setting up. Try again in a moment.");
      return;
    }

    try {
      setSubmitting(true);

      let storageIds: string[] = [];
      if (images.length > 0) {
        setStatusText(`Uploading ${images.length} photo${images.length > 1 ? "s" : ""}...`);
        storageIds = await Promise.all(
          images.map((uri) =>
            uploadImageToConvex(uri, () => generateUploadUrl({}))
          )
        );
      }

      setStatusText(isDraft ? "Saving draft..." : "Sharing post...");
      await createPost({
        content: content.trim(),
        images: storageIds,
        location: location.trim() || undefined,
        isDraft,
        scheduledFor:
          !isDraft && scheduledFor ? scheduledFor.getTime() : undefined,
      });

      setContent("");
      setImages([]);
      setLocation("");
      setScheduledFor(null);
      setStatusText("");

      if (isDraft) {
        Alert.alert("Draft saved", "You can finish it later.");
      } else {
        router.replace("/(tabs)");
      }
    } catch (error: any) {
      console.error("Error creating post:", error);
      const message =
        error?.data ||
        error?.message ||
        "Failed to create post. Please try again.";
      Alert.alert("Could not share", String(message));
    } finally {
      setSubmitting(false);
      setStatusText("");
    }
  };

  const handleSchedule = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    setScheduledFor(tomorrow);
    Alert.alert("Scheduled", "Post will be scheduled for tomorrow at 12:00 PM");
  };

  if (!isSignedIn) {
    return (
      <View style={styles.centered}>
        <Text style={styles.signInText}>Please sign in to create posts</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={styles.headerTitle}>Create</Text>
          <Text style={styles.headerSubtitle}>Share a moment</Text>
        </View>
        <TouchableOpacity
          onPress={() => submitPost(false)}
          style={[styles.shareButton, submitting && styles.shareButtonDisabled]}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={colors.white} size="small" />
          ) : (
            <Text style={styles.shareButtonText}>Share</Text>
          )}
        </TouchableOpacity>
      </View>

      {!!statusText && (
        <View style={styles.statusBar}>
          <ActivityIndicator size="small" color={colors.primaryDark} />
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.composerCard}>
          <View style={styles.composerHeader}>
            {user?.profileImage ? (
              <Image source={{ uri: user.profileImage }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitial}>
                  {(user?.username?.[0] || "A").toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.composerName}>{user?.username || "You"}</Text>
          </View>

          <TextInput
            style={styles.contentInput}
            placeholder="Write a caption..."
            placeholderTextColor={colors.grey}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            editable={!submitting}
          />

          {images.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.imagesRow}
            >
              {images.map((uri, index) => (
                <View key={`${uri}-${index}`} style={styles.imageWrapper}>
                  <Image source={{ uri }} style={styles.selectedImage} />
                  {!submitting && (
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Ionicons name="close" size={14} color={colors.white} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.optionsCard}>
          <TouchableOpacity
            style={styles.optionRow}
            onPress={pickImage}
            disabled={submitting}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.emptyIconBg }]}>
              <Ionicons name="images" size={18} color={colors.primaryDark} />
            </View>
            <Text style={styles.optionText}>Add photos</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.grey} />
          </TouchableOpacity>

          <View style={styles.optionRow}>
            <View style={[styles.optionIcon, { backgroundColor: colors.surfaceLight }]}>
              <Ionicons name="location" size={18} color={colors.info} />
            </View>
            <TextInput
              style={styles.locationInput}
              placeholder="Add location"
              placeholderTextColor={colors.grey}
              value={location}
              onChangeText={setLocation}
              editable={!submitting}
            />
          </View>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => submitPost(true)}
            disabled={submitting}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.surfaceLight }]}>
              <Ionicons name="bookmark" size={18} color={colors.warning} />
            </View>
            <Text style={styles.optionText}>Save draft</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.grey} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={handleSchedule}
            disabled={submitting}
          >
            <View style={[styles.optionIcon, { backgroundColor: colors.surfaceLight }]}>
              <Ionicons name="time" size={18} color="#8B5CF6" />
            </View>
            <Text style={styles.optionText}>
              {scheduledFor
                ? `Scheduled: ${scheduledFor.toLocaleString()}`
                : "Schedule post"}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.grey} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: SPACING.md,
      paddingBottom: 120,
    },
    signInText: {
      fontSize: 16,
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
    shareButton: {
      backgroundColor: colors.primaryDark,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: RADIUS.full,
      minWidth: 84,
      alignItems: "center",
    },
    shareButtonDisabled: {
      opacity: 0.7,
    },
    shareButtonText: {
      color: colors.white,
      fontWeight: "700",
      fontSize: 14,
    },
    statusBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: SPACING.lg,
      paddingVertical: 10,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    statusText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "500",
    },
    composerCard: {
      backgroundColor: colors.surface,
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: SPACING.md,
    },
    composerHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: SPACING.md,
    },
    avatar: {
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
    composerName: {
      fontWeight: "700",
      fontSize: 15,
      color: colors.text,
    },
    contentInput: {
      fontSize: 16,
      color: colors.text,
      minHeight: 120,
      lineHeight: 22,
    },
    imagesRow: {
      marginTop: SPACING.md,
    },
    imageWrapper: {
      position: "relative",
      marginRight: SPACING.md,
    },
    selectedImage: {
      width: 96,
      height: 96,
      borderRadius: RADIUS.md,
    },
    removeImageButton: {
      position: "absolute",
      top: 6,
      right: 6,
      backgroundColor: colors.overlay,
      borderRadius: 10,
      width: 20,
      height: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    optionsCard: {
      backgroundColor: colors.surface,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    optionRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: SPACING.lg,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    optionIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      marginRight: SPACING.md,
    },
    optionText: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      fontWeight: "500",
    },
    locationInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
    },
  });
}
