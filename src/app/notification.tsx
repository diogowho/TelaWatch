// Futuro arquivo para fazer as notificações da HomePage

/*import { BottomSheet, Button, Column, Host, ScrollView, Text } from "@expo/ui";
import { useState } from "react";
import { useColorScheme } from "react-native";

export default function BottomSheetSnapPointsExample() {
  const [isPresented, setIsPresented] = useState(false);
  const colorScheme = useColorScheme();
  const ink = { color: colorScheme === "dark" ? "#FFFFFF" : "#000000" };

  return (
    <>
      <Host matchContents>
        <Button label="Open" onPress={() => setIsPresented(true)} />
      </Host>
      <BottomSheet
        isPresented={isPresented}
        onDismiss={() => setIsPresented(false)}
        snapPoints={["half", "full"]}
      >
        <ScrollView>
          <Column spacing={12}>
            <Text textStyle={{ ...ink, fontSize: 20, fontWeight: "700" }}>
              Half / full sheet
            </Text>
            <Text textStyle={ink}>
              Drag the sheet between half and full screen height.
            </Text>
          </Column>
        </ScrollView>
      </BottomSheet>
    </>
  );
}*/
