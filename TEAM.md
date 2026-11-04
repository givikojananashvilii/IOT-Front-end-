# Home Guard: გუნდის განაწილება და პრეზენტაციის გეგმა

პროექტი ორ რეპოშია: **IOT-Backend** (Django) და **IOT-Front-end-** (React Native / Expo).

პროექტი 5 ნაწილად იყოფა **ფუნქციონალის მიხედვით**. თითოეულ წევრს ერთი ფუნქცია აქვს
**ბოლომდე**, ბექენდიც და აპლიკაციაც. ამ ფუნქციაზე კითხვას ის პასუხობს, რაც არ უნდა
ჰკითხონ: ბაზაზე, API-ზე თუ ეკრანზე.

| # | ნაწილი | ბექენდი | აპლიკაცია |
|---|---|---|---|
| 1 | ავტორიზაცია და ნავიგაცია | settings, JWT, რეგისტრაცია | client, ტოკენები, login/register, Router |
| 2 | დაცვის რეჟიმი და განგაში | SecuritySystem, განგაშის წესები | StatusCard, ModeSelector, ვიბრაცია |
| 3 | დეშბორდი: სენსორები, მოვლენები, სიმულაცია | Sensor, Event, dashboard API, სიმულაცია | დეშბორდის ეკრანი, SensorCard, EventItem, polling |
| 4 | კამერები | Camera, კადრის ხატვა, snapshot | კამერების სია, ლაივ კადრი, კამერის გვერდი |
| 5 | პარამეტრები, პროფილი, ჰარდვეარის API | UserSettings, პროფილი, device API, ტესტები | პარამეტრების ეკრანი, UI კომპონენტები, თემა |

> ზოგი ფაილი ორ წევრს ეკუთვნის (მაგ. `views.py`, დეშბორდის ეკრანი).
> ასეთ ფაილში თითოეული **თავის ფუნქციებს/კლასებს** ხსნის. ქვემოთ ზუსტად წერია, რომელს.

---

## როგორ მუშაობს მთლიანად (ეს ყველამ უნდა იცოდეს)

```
 ტელეფონი (Expo Go)                              კომპიუტერი (Django, პორტი 8000)
 ┌────────────────────────┐   HTTP + JSON         ┌───────────────────────────────┐
 │ ეკრანი (მაგ: დეშბორდი)  │ ──────────────────▶  │ urls.py   → რომელ view-ზე წავიდეს │
 │   ↓ securityApi.xxx()  │  Authorization:       │ views.py  → მოთხოვნის დამუშავება  │
 │ api/client.js          │  Bearer <JWT>         │ services.py → ლოგიკა (განგაში)  │
 │   ↑ JSON პასუხი         │ ◀──────────────────  │ models.py → SQLite ბაზა         │
 └────────────────────────┘                       └───────────────────────────────┘
```

1. მომხმარებელი შედის და სერვერი **JWT ტოკენებს** აბრუნებს. აპლიკაცია მათ დაშიფრულად ინახავს. *(წევრი 1)*
2. მომხმარებელი რთავს დაცვას: „სახლში“ ან „წასული“. *(წევრი 2)*
3. დეშბორდი ყოველ 4 წამში ითხოვს ახალ მონაცემებს. სენსორი ამოქმედდება (ახლა სიმულაციით). *(წევრი 3)*
4. სერვერი ამოწმებს რეჟიმს და რთავს **განგაშს**: ეკრანი წითლად ციმციმებს, ტელეფონი ვიბრირებს. *(წევრი 2)*
5. კამერები ავტომატურად იწყებენ ჩაწერას. ლაივ კადრი ყოველ წამს ახლდება. *(წევრი 4)*
6. პარამეტრებში იცვლება შეტყობინებები, პროფილი და პაროლი. მომავალში რეალური სენსორები device API-ით მიუერთდება. *(წევრი 5)*

**ზოგადი კითხვები (ყველამ უნდა იცოდეს):**
- *რატომ ორი ცალკე პროექტი?* ბექენდი მონაცემებს და ლოგიკას ინახავს, აპლიკაცია მხოლოდ აჩვენებს. ერთ ბექენდს მომავალში ვებ-საიტიც და რეალური მოწყობილობებიც მიუერთდება.
- *რა არის REST API?* მისამართების ნაკრები (`/api/cameras/`), სადაც HTTP მეთოდით (GET, POST, PATCH, DELETE) ვკითხულობთ ან ვცვლით მონაცემებს JSON ფორმატში.
- *რატომ Expo?* ერთი JavaScript კოდი Android-ზეც და iOS-ზეც მუშაობს. Expo Go-ით ტელეფონზე აპლიკაციის აწყობის გარეშე ეშვება.

---

## 👤 წევრი 1: ავტორიზაცია და ნავიგაცია

**ბექენდი (IOT-Backend):**
- `config/settings.py`: `INSTALLED_APPS`, `REST_FRAMEWORK`, `SIMPLE_JWT`, `CORS_ALLOW_ALL_ORIGINS`, `ALLOWED_HOSTS`
- `config/urls.py`: მთავარი მარშრუტები (`/api/auth/`, `/api/`)
- `accounts/serializers.py`: `UserSerializer`, `RegisterSerializer` (`validate_email`, `validate`, `create`)
- `accounts/views.py`: `tokens_for_user`, `RegisterView`
- `accounts/urls.py`: `register/`, `login/`, `refresh/`

**აპლიკაცია (IOT-Front-end-):**
- `src/config.js`: `resolveApiUrl` (სერვერის მისამართის პოვნა)
- `src/api/client.js`: **მთლიანად** (`apiRequest`, `refreshAccessToken`, `saveTokens`, `ApiError`...)
- `src/api/storage.js`: SecureStore
- `src/api/endpoints.js`: `authApi.login`, `authApi.register`, `authApi.me`
- `src/context/AuthContext.js`: `AuthProvider`, `login`, `register`, `logout`, `restoreSession`, `useAuth`
- `src/app/_layout.js`: `RootNavigator`, `Stack.Protected`
- `src/app/(tabs)/_layout.js`: ქვედა ტაბები
- `src/app/login.js`, `src/app/register.js`

**რას აჩვენებს:** რეგისტრაციას, გასვლას და ხელახლა შესვლას. აპლიკაციის დახურვა-გახსნის შემდეგ სესია რჩება.

**შესაძლო კითხვები:**
- *რა არის JWT და რატომ ორი ტოკენი?* JWT ხელმოწერილი ტოკენია, რომელშიც მომხმარებლის id წერია. access (60 წთ) ყველა მოთხოვნას ერთვის. refresh (7 დღე) მხოლოდ ახალი access-ის მისაღებად გამოიყენება. ასე access-ის მოპარვა ნაკლებად საშიშია.
- *რა ხდება, როცა access-ს ვადა გაუვა?* სერვერი 401-ს აბრუნებს. `client.js` ავტომატურად აგზავნის refresh-ს და მოთხოვნას იმეორებს. თუ refresh-იც ვადაგასულია, მომხმარებელი login-ზე გადადის.
- *სად ინახება ტოკენი?* `expo-secure-store`-ში (iOS Keychain / Android Keystore). ჩვეულებრივ ფაილში არ ინახება.
- *როგორ ინახება პაროლი ბაზაში?* ჰეშირებულად. `create_user` მას ღია ტექსტად არ წერს.
- *როგორ პოულობს ტელეფონი სერვერს?* Expo გვაწვდის კომპიუტერის IP-ს (`hostUri`) და იმავე IP-ზე 8000 პორტს ვიყენებთ. ამიტომ სერვერი `0.0.0.0:8000`-ზე ეშვება.
- *როგორ ვერ ხედავს შეუსვლელი მომხმარებელი დეშბორდს?* `Stack.Protected guard={isLoggedIn}`. თუ `user` ცარიელია, Router მხოლოდ login/register-ს უშვებს. სერვერზე კი ყველა endpoint `IsAuthenticated`-ით არის დაცული.
- *რა არის CORS?* ბრაუზერის წესი, რომელიც სხვა მისამართიდან მოთხოვნებს ზღუდავს. `corsheaders` ამ მოთხოვნებს ვუშვებთ, რომ Expo Web-მაც იმუშაოს.

---

## 👤 წევრი 2: დაცვის რეჟიმი და განგაში

**ბექენდი (IOT-Backend):**
- `security/models.py`: `SecuritySystem` (`MODE_*`, `is_alarm_triggered`, `is_armed`)
- `security/services.py`: `get_or_create_system`, `set_mode`, `should_trigger_alarm`, `raise_alarm`
- `security/serializers.py`: `SecuritySystemSerializer`, `ModeSerializer`
- `security/views.py`: `SystemView`, `SystemModeView`

**აპლიკაცია (IOT-Front-end-):**
- `src/components/StatusCard.js`: სტატუსის ბარათი, ციმციმის ანიმაცია (`Animated`)
- `src/components/ModeSelector.js`: სამი რეჟიმის ღილაკი
- `src/utils/format.js`: `MODES`, `getModeInfo`
- `src/api/endpoints.js`: `securityApi.setMode`, `securityApi.system`
- `src/app/(tabs)/index.js` (დეშბორდი): **მხოლოდ** `changeMode` და ვიბრაციის `useEffect` (`wasAlarm`, `Vibration.vibrate`)

**რას აჩვენებს:** „წასული“ რეჟიმის ჩართვას, განგაშს (წითელი ციმციმი და ვიბრაცია) და „განგაშის გათიშვას“.

**შესაძლო კითხვები:**
- *რა რეჟიმებია და რით განსხვავდება?* „გამორთული“ რეჟიმში განგაშს მხოლოდ კვამლი რთავს. „სახლში“ რეჟიმში ირთვება კარზე ან ფანჯარაზე (შიგნით მოძრაობა ნორმალურია). „წასული“ რეჟიმში ყველა სენსორზე ირთვება.
- *სად წყდება, ჩაირთოს თუ არა განგაში?* `services.should_trigger_alarm`. ერთი ფუნქციაა, რომელსაც სიმულაციაც და რეალური მოწყობილობაც იყენებს.
- *რა ხდება განგაშის დროს?* `raise_alarm` სისტემას `is_alarm_triggered=True`-ს უწერს, ქმნის კრიტიკულ მოვლენას და ყველა ჩართულ კამერას რთავს ჩაწერაზე.
- *რატომ იცვლება რეჟიმი ცალკე endpoint-ით (`/system/mode/`) და არა ჩვეულებრივი PATCH-ით?* გამორთვისას დამატებით ლოგიკაც უნდა შესრულდეს: განგაშის გათიშვა, სენსორების განულება, მოვლენის ჩაწერა. ცალკე endpoint-ით ეს ვერ გამოგვრჩება.
- *რატომ არ ვიბრირებს ტელეფონი ყოველ 4 წამში განგაშის დროს?* `wasAlarm` ref-ში ვინახავთ წინა მდგომარეობას და ვიბრაცია მხოლოდ მაშინ ხდება, როცა განგაში ახლახან ჩაირთო.
- *როგორ ციმციმებს ბარათი?* `Animated.loop`: გამჭვირვალობა 1-დან 0.4-მდე და უკან, 500 მილიწამში. განგაშის გათიშვისას ანიმაცია ჩერდება.

---

## 👤 წევრი 3: დეშბორდი (სენსორები, მოვლენები, სიმულაცია)

**ბექენდი (IOT-Backend):**
- `security/models.py`: `Sensor`, `Event`
- `security/services.py`: `create_default_devices`, `log_event`, `trigger_sensor`, `reset_sensor`, `simulate_random_event`, `refresh_simulation`
- `security/serializers.py`: `SensorSerializer`, `EventSerializer`
- `security/views.py`: `DashboardView`, `SimulateEventView`, `UserSystemMixin`, `SensorViewSet`, `EventViewSet`
- `security/urls.py`: Router და მარშრუტები
- `security/management/commands/seed_demo.py`: demo მომხმარებელი

**აპლიკაცია (IOT-Front-end-):**
- `src/app/(tabs)/index.js` (დეშბორდი): `loadDashboard`, `onRefresh`, `simulate`, `toggleSensor`, `resetSensor`, `markAllRead` და მთლიანი განლაგება
- `src/components/SensorCard.js`, `EventItem.js`, `StatTile.js`
- `src/hooks/usePolling.js`: ავტომატური განახლება
- `src/utils/format.js`: `timeAgo`, `sensorIcon`, `sensorStatus`, `severityStyle`
- `src/api/endpoints.js`: `dashboard`, `simulate`, `updateSensor`, `resetSensor`, `events`, `markAllRead`

**რას აჩვენებს:** სიმულაციის ღილაკს და ახალ მოვლენას სიაში, სენსორის გამორთვას, „ნორმაში დაბრუნებას“ და „ყველას წაკითხვას“.

**შესაძლო კითხვები:**
- *საიდან ჩნდება მონაცემები ახალ მომხმარებელთან?* პირველ მოთხოვნაზე `get_or_create_system` ქმნის სისტემას, `create_default_devices` კი მას 7 სენსორს და 3 კამერას უმატებს.
- *როგორ ახლდება დეშბორდი თავისით?* `usePolling` ყოველ 4 წამში იძახებს `loadDashboard`-ს. `useFocusEffect`-ის წყალობით სხვა ტაბზე გადასვლისას ჩერდება.
- *რატომ polling და არა WebSocket?* უფრო მარტივია და სასწავლო პროექტისთვის საკმარისი. რეალურ სისტემაში WebSocket-ს ან push შეტყობინებებს გამოვიყენებდით.
- *რა არის optimistic update?* `toggleSensor` გადამრთველს ეკრანზე **მაშინვე** ცვლის და სერვერს მერე უგზავნის, ამიტომ აპლიკაცია სწრაფი ჩანს. შეცდომისას მონაცემები თავიდან იტვირთება.
- *რას აკეთებს სიმულაცია?* `simulate_random_event` შემთხვევით ირჩევს სენსორს ან კამერას და იძახებს იმავე `trigger_sensor`-ს, რასაც მომავალში რეალური სენსორი გამოიძახებს.
- *რატომ ერთი `/dashboard/` მოთხოვნა და არა ოთხი?* ერთი მოთხოვნით ყველაფერი ერთად მოდის (სისტემა, სტატისტიკა, სენსორები, მოვლენები). ნაკლები ტრაფიკია და ეკრანი ერთდროულად ახლდება.
- *როგორ ვერ ხედავს ერთი მომხმარებელი მეორის სენსორებს?* `UserSystemMixin.get_queryset` ყოველთვის ფილტრავს `system=მიმდინარე მომხმარებლის სისტემა`.

---

## 👤 წევრი 4: კამერები

**ბექენდი (IOT-Backend):**
- `security/models.py`: `Camera`
- `security/services.py`: `camera_detect_motion`, `get_camera_frame`, `render_simulated_frame`, `_to_jpeg`
- `security/serializers.py`: `CameraSerializer` (`get_snapshot_url`)
- `security/views.py`: `CameraViewSet` (`perform_create`, `perform_update`, `perform_destroy`, `snapshot`)

**აპლიკაცია (IOT-Front-end-):**
- `src/app/(tabs)/cameras.js`: კამერების სია, „+“ ღილაკი
- `src/app/camera/[id].js`: კამერის გვერდი (`loadCamera`, `updateField`, `deleteCamera`, `confirmDelete`)
- `src/components/CameraFeed.js`: **ლაივ კადრი**
- `src/components/CameraCard.js`, `AddCameraModal.js`
- `src/api/endpoints.js`: `cameras`, `camera`, `createCamera`, `updateCamera`, `deleteCamera`, `cameraSnapshotSource`

**რას აჩვენებს:** ლაივ კადრებს, ახალი კამერის დამატებას, კამერის გამორთვას („კამერა გამორთულია“), ჩაწერის ჩართვას (REC) და მოძრაობის სილუეტს კადრში.

**შესაძლო კითხვები:**
- *როგორ მუშაობს „ვიდეო“?* ეს ე.წ. *snapshot polling*-ია. აპლიკაცია ყოველ წამს ახალ JPEG-ს ითხოვს `/snapshot/`-დან და სურათების სწრაფი ცვლა ვიდეოს ეფექტს ქმნის. ასე მუშაობს ბევრი IP კამერა და ESP32-CAM-იც.
- *საიდან მოდის კადრი?* ახლა სერვერი თავად ხატავს Pillow-ით (`render_simulated_frame`): ოთახი, ხმაური, დრო და REC. ღამით „ღამის ხედვის“ მწვანე ფერია, მოძრაობისას კი ადამიანის სილუეტი გადის.
- *რატომ `?t=` მისამართში?* ყოველ ჯერზე ახალი მისამართია, ამიტომ ტელეფონი ქეშიდან ძველ სურათს არ აჩვენებს. სერვერიც `Cache-Control: no-store`-ს აბრუნებს.
- *რატომ `expo-image` და არა ჩვეულებრივი `Image`?* ახალი კადრის ჩატვირთვამდე ძველს აჩვენებს, ამიტომ ეკრანი არ ციმციმებს.
- *რა არის `[id]` ფაილის სახელში?* დინამიური მარშრუტი. `/camera/3`-ზე `useLocalSearchParams()` აბრუნებს `{ id: "3" }`.
- *რა ხდება კამერის გამორთვისას?* `perform_update` ჩაწერასაც თიშავს (გამორთული კამერა ვერ ჩაწერს) და მოვლენას წერს. აპლიკაციაში კადრის განახლება ჩერდება.
- *რეალური კამერა როგორ მიუერთდება?* ESP32-CAM კადრს ატვირთავს `/api/device/cameras/<id>/frame/`-ზე, `get_camera_frame` კი სიმულაციის ნაცვლად ამ სურათს დააბრუნებს. აპლიკაცია არ იცვლება. *(device API წევრი 5-ისაა)*

---

## 👤 წევრი 5: პარამეტრები, პროფილი და ჰარდვეარის API

**ბექენდი (IOT-Backend):**
- `accounts/models.py`: `UserSettings`
- `accounts/serializers.py`: `UserSettingsSerializer`, `ChangePasswordSerializer`
- `accounts/views.py`: `MeView`, `SettingsView`, `ChangePasswordView`
- `accounts/urls.py`: `me/`, `settings/`, `change-password/`
- `security/views.py`: `DeviceAuthMixin`, `DeviceSensorView`, `DeviceFrameView`
- `security/serializers.py`: `DeviceSensorSerializer`
- `security/models.py`: `generate_device_key`, `device_key` ველი
- `security/admin.py`, `accounts/admin.py`: ადმინ პანელი
- `security/tests.py`: ავტომატური ტესტები

**აპლიკაცია (IOT-Front-end-):**
- `src/app/(tabs)/settings.js`: **პარამეტრების ეკრანი** (`loadSettings`, `updateSetting`, `saveProfile`, `changePassword`, `confirmLogout`, `Segmented`)
- `src/components/SettingRow.js`: `SettingRow`, `SwitchRow`
- `src/components/ui.js`: `Button`, `TextField`, `Card`, `SectionHeader`, `ErrorText`, `Loader`
- `src/theme.js`: ფერები და ზომები
- `src/api/endpoints.js`: `updateMe`, `getSettings`, `updateSettings`, `changePassword`, `updateSystem`

**რას აჩვენებს:** პარამეტრის შეცვლას, პროფილის რედაქტირებას, პაროლის შეცვლას, ადმინ პანელს (`/admin/`) და ტესტების გაშვებას (`python manage.py test`).

**შესაძლო კითხვები:**
- *რატომ ცალკე ცხრილი `UserSettings` და არა User-ის ველები?* Django-ს User მოდელს არ ვცვლით. პარამეტრები ცალკეა და `OneToOne` კავშირით ებმის. `get_or_create` მას პირველ მოთხოვნაზე ავტომატურად ქმნის.
- *როგორ ინახება პარამეტრი „შენახვის“ ღილაკის გარეშე?* `updateSetting` გადამრთველის შეცვლისთანავე აგზავნის `PATCH`-ს. შეცდომისას ძველი მნიშვნელობა ბრუნდება.
- *რატომ აბრუნებს პაროლის შეცვლა ახალ ტოკენებს?* რომ მომხმარებელს ხელახლა შესვლა არ დასჭირდეს. სერვერი ძველ პაროლსაც ამოწმებს (`validate_old_password`).
- *როგორ იცნობს სერვერი რეალურ მოწყობილობას?* ESP32 მომხმარებლის პაროლით ვერ შევა. ის ყოველ მოთხოვნაში აგზავნის `X-Device-Key` ჰედერს (შემთხვევითი გასაღები `SecuritySystem.device_key`-დან). არასწორ გასაღებზე სერვერი 403-ს აბრუნებს.
- *რას ამოწმებს ტესტები?* შესვლას, დახურულ endpoint-ებს, განგაშის წესებს, კამერის JPEG-ს, მომხმარებლების იზოლაციას და device გასაღებს. სულ 9 ტესტია.
- *რატომ `ui.js` და `theme.js`?* ღილაკი, ველი და ბარათი ერთხელ იწერება და ყველგან გამოიყენება. ფერის შესაცვლელად მხოლოდ `theme.js`-ს ვცვლით.

---

## 🎬 სადემონსტრაციო სცენარი (≈5 წუთი, თითოეული თავის ნაწილს აჩვენებს)

| # | ვინ | რას აჩვენებს |
|---|---|---|
| 1 | წევრი 1 | ახალი ანგარიშის რეგისტრაციას, მერე გასვლას და `demo`-თი შესვლას. ხსნის JWT-ს და ტოკენების შენახვას. |
| 2 | წევრი 3 | დეშბორდზე სტატუსია „გამორთული“. **სიმულაციის** შემდეგ ჩნდება ინფორმაციული მოვლენა, განგაშის გარეშე. სენსორს თიშავს და ხსნის polling-ს. |
| 3 | წევრი 2 | რთავს **„წასული“** რეჟიმს და აჭერს სიმულაციას. **განგაში**: წითელი ციმციმი და ვიბრაცია. ხსნის განგაშის წესების ცხრილს. |
| 4 | წევრი 4 | **კამერებზე** ყველა კამერა REC-ზეა. კამერას ხსნის, თიშავს და ამატებს ახალს. ხსნის snapshot polling-ს. |
| 5 | წევრი 2 | დეშბორდზე **„განგაშის გათიშვა“**. |
| 6 | წევრი 5 | **პარამეტრებში** ცვლის მგრძნობელობას და პროფილს. აჩვენებს `/admin/`-ს (ყველა მოვლენა ბაზაშია), device API-ს და ტესტებს. |

## გაშვების მოკლე ინსტრუქცია

```bash
# ბექენდი (პირველად: pip install -r requirements.txt, migrate, seed_demo)
cd IOT-Backend
.venv\Scripts\activate
python manage.py runserver 0.0.0.0:8000

# აპლიკაცია (ცალკე ტერმინალში; პირველად: npm install)
cd IOT-Front-end-
npx expo start          # შემდეგ QR კოდი Expo Go-ით
```

ანგარიში: `demo` / `demo12345`
