import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { StatusBar } from 'expo-status-bar'
import * as Notifications from 'expo-notifications'
import {
  getDiscoverUsers,
  getMatchDetail,
  getMatches,
  getMessages,
  getMyProfile,
  mobileSignIn,
  mobileSignUp,
  registerNotificationToken,
  removeNotificationToken,
  sendMessage,
  swipeUser,
  updateMyProfile,
} from './src/api'
import type { Match, Message, User } from './src/types'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

const STORAGE_TOKEN_KEY = 'dating_app_mobile_token'
const STORAGE_USER_KEY = 'dating_app_mobile_user'
const STORAGE_PUSH_TOKEN_KEY = 'dating_app_mobile_push_token'

type AuthMode = 'signin' | 'signup'
type AppTab = 'discover' | 'matches' | 'messages' | 'profile'

const genders = ['male', 'female', 'non-binary', 'other']

export default function App() {
  const [booting, setBooting] = useState(true)
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('signin')
  const [tab, setTab] = useState<AppTab>('discover')
  const [busy, setBusy] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signupName, setSignupName] = useState('')
  const [signupAge, setSignupAge] = useState('25')
  const [signupGender, setSignupGender] = useState('male')
  const [signupInterestedIn, setSignupInterestedIn] = useState<string[]>(['female'])
  const [signupBio, setSignupBio] = useState('')

  const [discoverUsers, setDiscoverUsers] = useState<User[]>([])
  const [discoverIndex, setDiscoverIndex] = useState(0)
  const [matches, setMatches] = useState<Match[]>([])
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [chatOtherUser, setChatOtherUser] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [profileDraft, setProfileDraft] = useState<Partial<User>>({})
  const [pushToken, setPushToken] = useState<string | null>(null)
  const [pendingMatchId, setPendingMatchId] = useState<string | null>(null)

  const currentDiscoverUser = useMemo(
    () => discoverUsers[discoverIndex] || null,
    [discoverUsers, discoverIndex]
  )

  const loadSession = useCallback(async () => {
    setBooting(true)
    try {
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem(STORAGE_TOKEN_KEY),
        AsyncStorage.getItem(STORAGE_USER_KEY),
      ])
      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      }
    } finally {
      setBooting(false)
    }
  }, [])

  useEffect(() => {
    void loadSession()
  }, [loadSession])

  const persistSession = async (nextToken: string, nextUser: User) => {
    setToken(nextToken)
    setUser(nextUser)
    await AsyncStorage.multiSet([
      [STORAGE_TOKEN_KEY, nextToken],
      [STORAGE_USER_KEY, JSON.stringify(nextUser)],
    ])
  }

  const setupPushNotifications = useCallback(async (authToken: string) => {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
        })
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      let finalStatus = existingStatus

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
      }

      if (finalStatus !== 'granted') {
        return
      }

      const expoPushToken = (await Notifications.getExpoPushTokenAsync()).data
      if (!expoPushToken) {
        return
      }

      await registerNotificationToken(authToken, expoPushToken)
      await AsyncStorage.setItem(STORAGE_PUSH_TOKEN_KEY, expoPushToken)
      setPushToken(expoPushToken)
    } catch (error) {
      console.error('Push setup failed:', error)
    }
  }, [])

  const logout = async () => {
    if (token) {
      try {
        const storedPushToken = pushToken || (await AsyncStorage.getItem(STORAGE_PUSH_TOKEN_KEY))
        if (storedPushToken) {
          await removeNotificationToken(token, storedPushToken)
        }
      } catch (error) {
        console.error('Failed to remove push token on logout:', error)
      }
    }

    setToken(null)
    setUser(null)
    setPushToken(null)
    setMatches([])
    setDiscoverUsers([])
    setMessages([])
    setSelectedMatch(null)
    setChatOtherUser(null)
    await AsyncStorage.multiRemove([STORAGE_TOKEN_KEY, STORAGE_USER_KEY, STORAGE_PUSH_TOKEN_KEY])
  }

  const fetchDiscover = useCallback(async () => {
    if (!token) return
    const users = await getDiscoverUsers(token)
    setDiscoverUsers(users)
    setDiscoverIndex(0)
  }, [token])

  const fetchMatches = useCallback(async () => {
    if (!token) return
    const nextMatches = await getMatches(token)
    setMatches(nextMatches)
  }, [token])

  const fetchProfile = useCallback(async () => {
    if (!token) return
    const profile = await getMyProfile(token)
    setUser((prev) => ({ ...prev, ...profile } as User))
    setProfileDraft({
      name: profile.name,
      age: profile.age,
      bio: profile.bio,
      gender: profile.gender,
    })
  }, [token])

  useEffect(() => {
    if (!token) return
    void fetchDiscover()
    void fetchMatches()
    void fetchProfile()
    void setupPushNotifications(token)
  }, [token, fetchDiscover, fetchMatches, fetchProfile, setupPushNotifications])

  useEffect(() => {
    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null
    ) => {
      if (!response) return
      const matchId = response.notification.request.content.data?.matchId
      if (typeof matchId === 'string' && matchId.trim().length > 0) {
        setPendingMatchId(matchId)
      }
    }

    void Notifications.getLastNotificationResponseAsync().then((response) => {
      handleNotificationResponse(response)
    })

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        handleNotificationResponse(response)
      }
    )

    return () => {
      subscription.remove()
    }
  }, [])

  useEffect(() => {
    if (!token || !selectedMatch) return
    let active = true
    const poll = async () => {
      try {
        const [chatMessages, matchDetail] = await Promise.all([
          getMessages(token, selectedMatch.id),
          getMatchDetail(token, selectedMatch.id),
        ])
        if (!active) return
        setMessages(chatMessages)
        setChatOtherUser(matchDetail.otherUser)
      } catch {
        if (active) {
          Alert.alert('Error', 'Unable to refresh messages.')
        }
      }
    }
    void poll()
    const id = setInterval(() => void poll(), 3000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [token, selectedMatch])

  const onSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Email and password are required.')
      return
    }
    setBusy(true)
    try {
      const result = await mobileSignIn(email.trim().toLowerCase(), password)
      await persistSession(result.token, result.user)
    } catch (error: any) {
      Alert.alert('Sign in failed', error.message || 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  const onSignUp = async () => {
    if (!email.trim() || !password.trim() || !signupName.trim()) {
      Alert.alert('Missing fields', 'Name, email and password are required.')
      return
    }
    setBusy(true)
    try {
      const result = await mobileSignUp({
        email: email.trim().toLowerCase(),
        password,
        name: signupName.trim(),
        age: Number(signupAge) || 25,
        gender: signupGender,
        interestedIn: signupInterestedIn,
        bio: signupBio || undefined,
      })
      await persistSession(result.token, result.user)
    } catch (error: any) {
      Alert.alert('Sign up failed', error.message || 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  const onSwipe = async (action: 'like' | 'pass') => {
    if (!token || !currentDiscoverUser) return
    setBusy(true)
    try {
      const result = await swipeUser(token, currentDiscoverUser.id, action)
      if (result.isMatch && action === 'like') {
        Alert.alert('New Match', `You matched with ${currentDiscoverUser.name}`)
      }
      setDiscoverIndex((prev) => prev + 1)
      if (discoverIndex + 1 >= discoverUsers.length) {
        await fetchDiscover()
      }
      await fetchMatches()
    } catch (error: any) {
      Alert.alert('Swipe failed', error.message || 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  const openChat = (match: Match) => {
    setSelectedMatch(match)
    setTab('messages')
  }

  const openChatByMatchId = useCallback(
    async (matchId: string) => {
      if (!token) return

      try {
        let targetMatch = matches.find((m) => m.id === matchId) || null
        if (!targetMatch) {
          const refreshedMatches = await getMatches(token)
          setMatches(refreshedMatches)
          targetMatch = refreshedMatches.find((m) => m.id === matchId) || null
        }

        if (!targetMatch) {
          Alert.alert('Conversation unavailable', 'This match could not be found.')
          return
        }

        setSelectedMatch(targetMatch)
        setTab('messages')
      } catch (error) {
        console.error('Failed to open match from notification:', error)
      }
    },
    [token, matches]
  )

  useEffect(() => {
    if (!token || !pendingMatchId) return
    void openChatByMatchId(pendingMatchId)
    setPendingMatchId(null)
  }, [token, pendingMatchId, openChatByMatchId])

  const onSendMessage = async () => {
    if (!token || !selectedMatch || !newMessage.trim()) return
    const content = newMessage.trim()
    setNewMessage('')
    try {
      await sendMessage(token, selectedMatch.id, content)
      const nextMessages = await getMessages(token, selectedMatch.id)
      setMessages(nextMessages)
      await fetchMatches()
    } catch (error: any) {
      Alert.alert('Message failed', error.message || 'Try again.')
      setNewMessage(content)
    }
  }

  const onSaveProfile = async () => {
    if (!token) return
    setBusy(true)
    try {
      const updated = await updateMyProfile(token, {
        name: profileDraft.name,
        age: profileDraft.age ? Number(profileDraft.age) : undefined,
        bio: profileDraft.bio,
        gender: profileDraft.gender,
      })
      setUser(updated)
      Alert.alert('Saved', 'Profile updated.')
    } catch (error: any) {
      Alert.alert('Update failed', error.message || 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  const toggleInterestedIn = (value: string) => {
    setSignupInterestedIn((prev) =>
      prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value]
    )
  }

  if (booting) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.subtle}>Loading...</Text>
      </SafeAreaView>
    )
  }

  if (!token || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.authContainer}>
          <Text style={styles.title}>Dating App Mobile</Text>
          <Text style={styles.subtle}>Production API powered native client</Text>

          <View style={styles.switchRow}>
            <Pressable style={[styles.switchBtn, authMode === 'signin' && styles.switchBtnActive]} onPress={() => setAuthMode('signin')}>
              <Text style={styles.switchText}>Sign In</Text>
            </Pressable>
            <Pressable style={[styles.switchBtn, authMode === 'signup' && styles.switchBtnActive]} onPress={() => setAuthMode('signup')}>
              <Text style={styles.switchText}>Sign Up</Text>
            </Pressable>
          </View>

          <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

          {authMode === 'signup' && (
            <>
              <TextInput style={styles.input} placeholder="Full name" value={signupName} onChangeText={setSignupName} />
              <TextInput style={styles.input} placeholder="Age" keyboardType="numeric" value={signupAge} onChangeText={setSignupAge} />
              <TextInput style={styles.input} placeholder="Gender (male/female/non-binary/other)" value={signupGender} onChangeText={setSignupGender} />
              <Text style={styles.label}>Interested In</Text>
              <View style={styles.chipsRow}>
                {genders.map((g) => (
                  <Pressable key={g} onPress={() => toggleInterestedIn(g)} style={[styles.chip, signupInterestedIn.includes(g) && styles.chipActive]}>
                    <Text>{g}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput style={[styles.input, styles.multiline]} placeholder="Bio" multiline value={signupBio} onChangeText={setSignupBio} />
            </>
          )}

          <Pressable style={styles.primaryBtn} onPress={authMode === 'signin' ? onSignIn : onSignUp} disabled={busy}>
            <Text style={styles.primaryBtnText}>{busy ? 'Please wait...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.tabRow}>
        {(['discover', 'matches', 'messages', 'profile'] as AppTab[]).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tabButton, tab === t && styles.tabButtonActive]}>
            <Text style={styles.tabText}>{t}</Text>
          </Pressable>
        ))}
        <Pressable onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.page}>
        {tab === 'discover' && (
          <View>
            <Text style={styles.sectionTitle}>Discover</Text>
            {!currentDiscoverUser && <Text style={styles.subtle}>No profiles right now.</Text>}
            {currentDiscoverUser && (
              <View style={styles.card}>
                <Text style={styles.name}>{currentDiscoverUser.name}, {currentDiscoverUser.age}</Text>
                <Text style={styles.subtle}>{currentDiscoverUser.bio || 'No bio yet.'}</Text>
                <View style={styles.actionsRow}>
                  <Pressable style={styles.secondaryBtn} onPress={() => void onSwipe('pass')} disabled={busy}>
                    <Text>Pass</Text>
                  </Pressable>
                  <Pressable style={styles.primaryBtnSmall} onPress={() => void onSwipe('like')} disabled={busy}>
                    <Text style={styles.primaryBtnText}>Like</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}

        {tab === 'matches' && (
          <View>
            <Text style={styles.sectionTitle}>Matches</Text>
            {matches.length === 0 && <Text style={styles.subtle}>No matches yet.</Text>}
            {matches.map((match) => (
              <Pressable key={match.id} style={styles.card} onPress={() => openChat(match)}>
                <Text style={styles.name}>{match.user.name}, {match.user.age}</Text>
                <Text style={styles.subtle}>{match.lastMessage?.content || 'Tap to start chat'}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {tab === 'messages' && (
          <View>
            <Text style={styles.sectionTitle}>Messages</Text>
            {!selectedMatch && <Text style={styles.subtle}>Select a match from the Matches tab.</Text>}
            {selectedMatch && (
              <View>
                <Text style={styles.name}>{chatOtherUser?.name || selectedMatch.user.name}</Text>
                <View style={styles.messagesBox}>
                  {messages.length === 0 && <Text style={styles.subtle}>No messages yet.</Text>}
                  {messages.map((m) => (
                    <View key={m.id} style={[styles.message, m.senderId === user.id ? styles.myMessage : styles.theirMessage]}>
                      <Text style={m.senderId === user.id ? styles.myMessageText : undefined}>{m.content}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.actionsRow}>
                  <TextInput
                    style={[styles.input, styles.messageInput]}
                    placeholder="Write a message"
                    value={newMessage}
                    onChangeText={setNewMessage}
                  />
                  <Pressable style={styles.primaryBtnSmall} onPress={() => void onSendMessage()}>
                    <Text style={styles.primaryBtnText}>Send</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}

        {tab === 'profile' && (
          <View>
            <Text style={styles.sectionTitle}>Profile</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={String(profileDraft.name || '')}
              onChangeText={(v) => setProfileDraft((prev) => ({ ...prev, name: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Age"
              keyboardType="numeric"
              value={String(profileDraft.age || '')}
              onChangeText={(v) => setProfileDraft((prev) => ({ ...prev, age: Number(v) }))}
            />
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Bio"
              multiline
              value={String(profileDraft.bio || '')}
              onChangeText={(v) => setProfileDraft((prev) => ({ ...prev, bio: v }))}
            />
            <Pressable style={styles.primaryBtn} onPress={() => void onSaveProfile()} disabled={busy}>
              <Text style={styles.primaryBtnText}>Save Profile</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f5f7',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  authContainer: {
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtle: {
    color: '#6b7280',
  },
  switchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
  },
  switchBtnActive: {
    backgroundColor: '#fb7185',
  },
  switchText: {
    fontWeight: '600',
    color: '#111827',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
  },
  chipActive: {
    backgroundColor: '#fecdd3',
  },
  primaryBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#e11d48',
    alignItems: 'center',
  },
  primaryBtnSmall: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#e11d48',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  tabButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: '#fecdd3',
  },
  tabText: {
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  logoutBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  page: {
    padding: 14,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  name: {
    fontWeight: '700',
    fontSize: 16,
    color: '#111827',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
  },
  messagesBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    borderColor: '#e5e7eb',
    borderWidth: 1,
    gap: 8,
    minHeight: 180,
    marginTop: 10,
  },
  message: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    maxWidth: '85%',
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#e11d48',
  },
  myMessageText: {
    color: '#fff',
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#e5e7eb',
  },
  messageInput: {
    flex: 1,
    marginTop: 0,
  },
})
