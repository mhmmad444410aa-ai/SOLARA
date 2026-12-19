# SOLARA

**5.1.0 Android test branch** · [Integration and privacy checks](HUAWEI_ADS.md). This build uses live non-personalized Huawei ads. The older release below is the offline production build.

**Island Flight** — Fly across 144 campaign levels and twelve regions. Choose from nine aircraft and ten paint schemes.

[Play the browser edition](https://solara-island-flight-7852.mhmmad444410aa.chatgpt.site/) · [Download Android APK · v5.0.1](https://github.com/mhmmad444410aa-ai/SOLARA/releases/download/v5.0.1/SOLARA-5.0.1-Release.apk) · [Release notes and verification files](https://github.com/mhmmad444410aa-ai/SOLARA/releases/tag/v5.0.1)

Android 8+ with a current WebView and WebGL. The v5.0.1 APK is production-signed. Progress is stored locally and is separate between the website and the app.

[Version 5.0](https://github.com/mhmmad444410aa-ai/SOLARA/releases/tag/v5.0.0) is a legacy test-signed build. v5.0.1 cannot update it in place. Uninstalling can erase local progress; use a different device or a clean emulator if you want to try v5.0.1 without removing 5.0.

<img src="store/play4-1.png" width="240" alt="City race"> <img src="store/finish4.png" width="240" alt="Flight rewards">

## Controls

Drag horizontally and vertically, or use the arrow keys. Follow the direction indicator. Aim the center of the plane at the center of a ring for a one-hit shield. Three consecutive gates trigger a speed burst. Mines cost one heart or a shield and break the multiplier. In Classic mode, finish with at least 10 of 18, 16 of 24 or 22 of 30 rings.
## Build
Linux, Java 21, zip, Android platform 35 and Build Tools 35.0.0. Run from this folder
```
BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0" ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar" bash build.sh
python3 pack.py
```
Outputs in build/ are Solara.apk and Solara.html. A new local test key is created when missing. It cannot update the originally delivered package. Uninstalling deletes local scores. Keep signing keys private. For production sign build/aligned.apk separately. Android 8+ with current WebView and hardware WebGL required.
## Test
Python Playwright and /usr/bin/chromium in a sandboxed test environment. Run check.py for mechanics and screenshots, verify_web.py for standalone touch simulation. capture.py renders icon and feature artwork from the model. Screenshots in store are Chromium renders, not Android device captures.
## Credits
Three.js r160 (npm three@0.160.1), MIT notice bundled in assets/LICENSE.txt. Models, materials, game logic and synthesized effects created for this project. No external model packs. System fonts. Android SDK, OpenJDK, Playwright and Chromium are build or test tools only.

## 2.0 Hangar
English is selected on first launch, including migration from v1 where the old locale may have been automatic. Change the language in Settings. Existing classic best scores and original paints are kept. Classic goals are 10/16/22 gates. Challenge changes paths and mines and requires 14/20/26. Each mode and route combination has three medals for a win, every ring and a no-damage win. A shield absorbs a hit without losing health.

The wallet settles on victory or defeat. Leaving via Home before the finish forfeits the run. Each gate pays 10, a centered gate adds 5, a pickup pays 35, victory adds 75 and the first win of each course/mode adds 125. Preview by dragging the model. Confirm paid unlocks and equip owned items at no cost. Aircraft differ visually with identical handling. No accounts, cash payments or cloud saves. Web storage depends on the browser allowing local storage.

check.py includes scripted runs and a temporary test wallet for the all-items purchase test. Screenshots named night and sunset use unlocked test items. Production starts with zero coins. No v1 signing key is included in the source archive.

## 3.0
Campaign is the default. Tap the level name to open a 12-level map page. Cycle modes for Classic and Challenge. Each level raises base speed by 0.12 m/s, from 12 to 26.28. Two 2.5-second brake charges per run (tap Brake or press Space). Win for one star, collect every ring for another and finish at full health for the third. Stage awards accumulate across runs. Completion bonus is 50 + 3 per prior level. First completion of each zone finale pays an extra 600. Existing purchases remain unlocked.
Run sweep.py for 144 full automated routes, campaign.py for map and win UI, regression.py for layouts and migration, daily_test.py for daily replay and verify_web.py after python pack.py. Screenshots are from Chromium; partial result and catalog tests seed fixture data.

## 3.1
Choose Endless on the home screen. Survive 12 gates per sector. A missed gate costs a heart. Each sector adds 200 coins and restores one brake up to two. Speed rises from 14 to 29 m/s before boost. Pause and select Finish & bank to keep earnings before exiting. Home abandons an unfinished flight. Green gates restore a heart or add a shield, violet gates double the ring reward. Run endless_test.py for the new scenarios.

## 3.2
After a win, defeat or banked Endless run, select one free perk before the next takeoff. Tap the selected perk to cancel it. A selection survives a reload until takeoff. Shield absorbs one mine, magnet attracts nearby pickups for 12 seconds, extra brake increases starting charges from two to three. Perks do not stack.
Missions rotate after completion. Earn 180 for 18 rings, 240 for 8 flying coins or 300 for 6 center hits. Progress is credited on settlement, at most one mission per run. A repaired heart no longer restores the no-damage star. Run rewards_test.py and regression.py for the new scenarios.

## 4.0 campaign

| Level ending | Goal |
| --- | --- |
| 1, 5, 9 | Fly through the displayed number of rings. |
| 2, 7 | Finish first against two computer pilots. Hit cyan arrows to boost. |
| 3, 8 | Keep close to the yellow aircraft. Tracking measures distance spent in range. |
| 4, 6 | Intercept enough orange cargo crates. |
| 0 | Reach the ring target and the finish before the storm timer runs out. |

Tap your rank for achievements and 350 coins once per UTC day. Open Hangar → Workshop to improve boost power, steering and post-impact immunity. Each upgrade costs 800, 2,200 and 4,800 coins in succession. Tap twice to confirm. See the 5.0 price list below. All aircraft share flight physics.

Use Watch flight on the results screen. The latest flight lives in memory until you leave or start another flight. Playback cannot settle rewards again. Scenery frames the course. Mines and missed Endless gates cause damage. Water uses simulated highlights and ripples.

Run systems_test.py to test daily gifts, the workshop, idle flights, achievements and replay settlement. Tests use Chromium, SwiftShader and Playwright. Wallet fixtures are local to test contexts.

## 5.0 · Prism Fjord and Solar Causeway

144 courses, 432 stars, smoother pitch, a full shield bubble and new health indicators. Each aircraft remembers its own finish. Ember is included. Existing global paint rights carry over to every aircraft. Purchases made after migration apply only to the equipped aircraft. All prices are in game coins.

| Aircraft | Price | Paint range |
|---|---:|---:|
| Kestrel | Free | 2,000–3,000 |
| Skylark | 6,500 | 3,000–5,000 |
| Vortex | 12,000 | 4,500–7,500 |
| Eclipse | 19,000 | 6,000–10,000 |
| Manta | 45,000 | 9,000–18,000 |
| Phoenix | 65,000 | 14,000–26,000 |
| Imperial | 92,000 | 22,000–44,000 |
| Aurora | 80,000 | 18,000–36,000 |
| Helios | 100,000 | 25,000–50,000 |

Offline build with ads disabled. See [Huawei integration notes](HUAWEI_ADS.md). Run garage_test.py for per-aircraft purchases and upgrade migration. Run ads_test.py for disabled mode and simulated provider callbacks. The launch trailer shows the earlier 4.0 campaign.
