import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { FFmpegKit } from "ffmpeg-kit-react-native";
import { useState } from "react";
import { ActivityIndicator, Button, Text, View } from "react-native";


export const EditorScreen = () => {
    const [videoUri, setVideoUri] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [outputUri, setOutputUri] = useState(null);

    const pickVideo = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: "video/*",
        });

        if (result.assets && result.assets.length > 0) {
            setVideoUri(result.assets[0].uri);
            setOutputUri(null);
        }
    };

    const rotateVideo = async () => {
        if (!videoUri) return;

        try {
            setProcessing(true);

            const outputPath = FileSystem.documentDirectory + "rotated.mp4";

            const fileExists = await FileSystem.getInfoAsync(outputPath);
            if (fileExists.exists) {
                await FileSystem.deleteAsync(outputPath, { idempotent: true });
            }

            const command = `-i "${videoUri}" -vf "transpose=1" -c:a copy "${outputPath}"`;

            await FFmpegKit.execute(command);

            setOutputUri(outputPath);
        } catch (err) {
            console.error("Ошибка при повороте:", err);
        } finally {
            setProcessing(false);
        }
    };

    const shareVideo = async () => {
        if (outputUri && (await Sharing.isAvailableAsync())) {
            await Sharing.shareAsync(outputUri);
        }
    };

    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Button title="Выбрать видео" onPress={pickVideo} />
            {videoUri && <Text style={{ marginVertical: 10 }}>Выбрано видео</Text>}

            {videoUri && !outputUri && !processing && (
                <Button title="Перевернуть видео" onPress={rotateVideo} />
            )}

            {processing && <ActivityIndicator size="large" style={{ margin: 20 }} />}

            {outputUri && (
                <View style={{ marginTop: 20 }}>
                    <Text>Видео перевернуто!</Text>
                    <Button title="Скачать / Поделиться" onPress={shareVideo} />
                </View>
            )}
        </View>
    )
}
