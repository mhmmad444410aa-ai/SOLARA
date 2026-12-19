Solara 1.0 — independent prototype
1. Three.js 0.160.1 MIT vendored, procedural plane, six instanced island sectors, rings and mines. Android shell forked from local Lumitra project with new package.
2. Offline Chromium SwiftShader launch, 390x800. Reviewed menu and flight captures. Initial frame 127 draw calls. Issues: guidance disappears on first ring, horizon obscures gates and height is hard to judge.
3. Added center-hit shield, particle burst, independent tutorial and distance arrow. Automated target-following tests with 60 Hz updates completed 18/24/30 rings. Pause, restart, menu, paint, sound toggle, language and persistence exercised. Initial post-effects flight at 116 draw calls, 95,996 triangles.
4. Reduced geometry on the opening frame to 71,876 triangles and 108 calls in Chromium SwiftShader. Adaptive resolution, limited physics steps, context handling. Layout bounds checked across 5 locales at 320×568, 780×360, 412×915. Idle flight loses on all three courses.
5. Test-signed APK 1.0, package games.solara.light API 26+ target 35, v2/v3, zipalign and ZIP integrity checked. Assets byte-compared against the packaged APK. Offline standalone build passed simulated touch drag, pause and resume. Geometry counter stayed 9 before and after 100 menu/start/pause transitions in the test. This is not a full memory or performance profile.
Open: device install, WebView GPU support, battery, sound on device, review localization and difficulty with players, verify name availability, publisher details and release signing. No production signing keys included.

## 2.0
1. Reused package, build pipeline and local development key. English default with migration of prior colors and scores. Added separate classic and challenge records, 3 medals per course and award ledger.
2. Built Kestrel, Skylark, Vortex and Eclipse selection with preview and price confirmation, added five paid colors. Fixed nested fin transforms before batching. Reviewed screenshots of the English menu, hangar, settings and flight.
3. Six automated target-following runs succeeded with 18/24/30 gates in each mode. Initial totals before optional pickups were 470/560/650 coins on first perfect wins.
4. Added optional 35-coin pickups. Six automated first victories earned 540, 560, 650, 540, 560, 650 coins with center-targeted steering. Verified confirmation, single debit, insufficient funds, reload, assisted controls, language and migration of simulated v1 JSON in offline Chromium. Layout width checks at 320×568, 780×360, 390×800.
5. All catalog items tested with a synthetic test wallet, including repeated clicks. Verified APK archive and exact embedded assets, zipalign, v2/v3 signature, same signer SHA-256 as v1, versionCode 2. Standalone HTML simulated touch and pause/resume passed. WebGL geometry count 11 before and after 100 state changes. No physical Android device or emulator available, so install/upgrade, battery, memory profiling and device performance remain unverified. Test-signed candidate only.
2.1 — Daily flight uses UTC day, awards 250 first daily win, magnet 6 s every 4 consecutive gates. Offline Chromium daily replay bonus 250 then 0. Disabled scripts, missing WebGL and touch tests passed for standalone. Private site deployed. No Android device test.

## 3.0 (4)
1. Extended local v2 schema using stable item IDs and existing classic records. English default unchanged. Simulated migration retained Eclipse, Orchid, 7213 coins and a prior score.
2. Results redesign tested with one and three medals, Arabic and English screenshots. Corrected RTL fractions and compact landscape layout. Width checks across five languages and three sizes. Results replay, pause and brake tests.
3. Expanded to 7 aircraft including three procedural premium models. Purchases tested in Chromium using a synthetic wallet. Ten regions, map, new coastal props, 120 deterministic layouts. Old modes retained.
4. Target-following automation using 30 Hz updates cleared all 120 distinct routes; base speeds strictly increased. This tests feasibility, not human difficulty. Touch simulation passed. Daily first/repeat rewards 250/0. Desktop Chromium software WebGL only.
5. v2/v3 APK signature, alignment, packed assets checked. Same test certificate as 2.1. Device install, battery, GPU and real save migration still require Android device validation.

## 3.1 • Android version 5
Public site access enabled at owner request. Endless sectors, personal best, speed readout, green repair gates and violet double rewards. Offline Chromium tests passed for 20 sectors (240 gates), banking, persistence, loss/restart, both special gate effects, 120 campaign levels, daily claim and simulated touch. APK signed for testing with v2/v3 verification. Physical Android installation and performance untested.

## 3.2 (Android 6th build, versionCode 6)
Tested free perk selection/reload/consumption, multitouch brake steering, repaired health after damage, small and landscape results in five languages, daily rewards, campaign sweep and Endless. Updated the old Endless expected balance to include one 180-coin mission payout and verified it after reload. Local test logs in results32.log, standalone.log and endless.log. Live public Chromium smoke test reached the menu, started a flight and paused. Same Android testing certificate as 3.1 and v2/v3 signatures verified. Physical mobile and battery testing pending.

## 4.0 · Mixed campaign
1. Added two waypoint-steered racers with mine avoidance, tracking by distance in range, cargo intercepts and 12 timed storm finales. The yellow pursuit target follows the course at a fixed lead. Rivals use local steering rules.
2. Added city, peaks, tunnel and cave scenery alongside islands. Scenery is decorative. Added simulated water highlights, clustered clouds, rain, weather lighting, airframes and results effects. Checked mobile-width renders in Chromium.
3. Added workshop, five ranks, five achievements and a separate daily gift. Tested duplicate claims, upgrade balances after reload, a race trophy and unchanged wallet/XP after replay. Replays sample poses in memory and thin out on long flights.
4. Idle flight initially won several races and pursuits. Reworked flight paths and pursuit scoring. The expanded idle test also caught levels 5, 15 and 25. Changed that pattern. Final systems_test.py recorded zero idle wins in 120 with all upgrades. sweep.py completed all 120 using programmatic steering without upgrades. This validates reachability, not human difficulty.
5. Checked catalog purchases, migration, result layouts, brakes, retries, offline touch and APK assets. Android versionCode 7 uses the prior test certificate, verified v2 and v3. No physical device testing or production signing. Website and Android saves are independent.

## 5.0
1. Separated game-side rewards from a future native provider. No installed ad interface, ad SDK, network permission or official IDs. Mock-only tests covered disabled UI, reward callbacks, duplicates, dismissal, timeout, offline failure and interstitial cadence.
2. Tested all 81 paint transactions, equipped state after reload and migration from a shared-paint save.
3. Replaced the flat shield with a Fresnel shell, redrew hearts, added smoother pitch and reviewed mobile Chromium captures. Store screenshots use test saves.
4. Extended the campaign to 144. Scripted steering completed all courses. Fully upgraded idle flights scored zero wins.
5. Built versionCode 8 with the prior test certificate, verified APK assets and tested the standalone offline touch controls. No physical device, production key or live Huawei tests.

## 5.1.0 Android integration candidate
Built an Android test APK with Huawei banner and interstitial modules. Verified the packaged classes and placement strings, v2 and v3 signatures, asset integrity, and restricted manifest permissions. No production signing, physical Android ad display or publisher verification performed.
