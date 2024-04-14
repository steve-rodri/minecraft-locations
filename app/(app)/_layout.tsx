import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";
import { Session, User } from "@supabase/supabase-js";
import { Redirect, Stack } from "expo-router";
import { YStack, Text } from "tamagui";

export default function AppLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      supabase.auth.getUser().then(({ data: { user } }) => {
        setSupabaseUser(user);
        setLoading(false);
      });
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  if (loading) {
    return (
      <YStack justifyContent="center" alignItems="center">
        <Text>Loading...</Text>
      </YStack>
    );
  }

  if (!session && supabaseUser) {
    return <Redirect href="/create-password" />;
  }

  if (!session) {
    return <Redirect href="/sign-in" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
