import "react-native-reanimated";

import { api } from "@/constants/client";
import { hsvToRgb } from "@/utils/functions";
import {
  Canvas,
  Mask,
  Paint,
  Rect,
  Image as SkiaImage,
  useImage,
} from "@shopify/react-native-skia";
import { Buffer } from "buffer";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Button, Dimensions } from "react-native";
import { ColorWheel } from "react-native-color-wheel";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const HEIGHT = 400;

export default function Index() {
  const [image, setImage] = useState<string | undefined>(undefined);
  const [mask, setMask] = useState<string | undefined>(undefined);
  const [wallColor, setWallColor] = useState<string>("rgba(255,0,0,0.6)");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      base64: false,
    });

    if (!result.canceled) {
      setMask(undefined);
      return result.assets[0].uri;
    }
  };

  const uploadImage = async (imageUri: string) => {
    const formData = new FormData();

    formData.append("file", {
      uri: imageUri,
      name: "room.jpg",
      type: "image/jpeg",
    } as any);

    const response = await api.post("/segment-wall", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      responseType: "arraybuffer",
    });

    // Convert binary PNG → base64
    const base64Mask = Buffer.from(response.data, "binary").toString("base64");

    return `data:image/png;base64,${base64Mask}`;
  };

  const onWallColorChange = (color: { h: number; s: number; v: number }) => {
    const { h, s, v } = color;
    const a = 0.7; // fixed alpha value
    const rgb = hsvToRgb(h, s, v);
    setWallColor(`rgba(${rgb.r},${rgb.g},${rgb.b},${a})`);
  };

  const roomImage = useImage(image);
  const wallMask = useImage(mask);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
      }}
    >
      <Button
        title="Pick Image"
        onPress={async () => {
          const uri = await pickImage();
          setImage(uri);
          if (uri) {
            const maskUri = await uploadImage(uri);
            setMask(maskUri);
          }
        }}
      />
      <Canvas style={{ width, height: HEIGHT }}>
        {roomImage && (
          <SkiaImage
            image={roomImage}
            x={0}
            y={0}
            width={width}
            height={HEIGHT}
            fit="contain"
          />
        )}

        {wallMask && (
          <Mask
            mask={
              <SkiaImage
                x={0}
                y={0}
                width={width}
                height={HEIGHT}
                image={wallMask}
              />
            }
          >
            <Rect width={width} height={HEIGHT} color={wallColor}>
              <Paint color="transparent" blendMode="multiply" />
            </Rect>
          </Mask>
        )}
      </Canvas>

      <ColorWheel
        initialColor={wallColor}
        onColorChange={onWallColorChange}
        style={{ width: 200, height: 200 }}
      />
    </SafeAreaView>
  );
}
