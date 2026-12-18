# SOLARA 5.0 · Huawei integration handoff

The APK is offline. No Huawei SDK, unit IDs, Internet permission, initialized bridge, analytics or paid impressions. Browser builds have no provider. The new ads_test.py provider runs only in Playwright.

## Placement contract

| Slot | Trigger | Successful outcome |
| --- | --- | --- |
| DOUBLE | Optional after a win | Credit the displayed total once more, without repeating XP or unlocks |
| REVIVE | Optional at zero health before settlement | One heart, shield and paused resume once per run |
| COINS | Optional in the catalog | Add 500 coins |
| TRIAL | Optional on a locked premium aircraft | Start a single flight with that model without changing ownership |
| BREAK | Next after every fourth win | Continue regardless of outcome. Skip if a reward was requested on that win or a revive was used |

Missing inventory skips offers. Revive never changes the outcome of a missed objective at the finish. A timeout after 90 seconds discards late events. The JS layer ignores mismatched or repeated replies. Local balances are not fraud-proof.

## Future Android release

1. Confirm current Huawei publisher eligibility, target devices, package games.solara.light, signing and store rules. Obtain official app and placement IDs through the publisher account. Keep credentials and signing keys out of Git. Choose the production key before first store distribution.
2. Replace the lightweight Android packaging script with an Android Gradle build for the SDK dependencies, resources and merged manifest. Use the current official Huawei documentation for supported SDK versions, permissions and configuration. Preserve the WebView origin and file allowlist.
3. Implement AdGateway.Provider using native rewarded and interstitial formats. Use a thread-safe cached ready state. Require consent and applicable age/privacy checks, frequency limits, foreground status and loaded inventory. Never load ad pages into the game WebView. Release listeners and SDK resources on destruction.
4. Map Slot.unit values in the new Android build. In Game.java replace the null provider and enable AdGateway.ENABLED only in configured builds. Keep an offline variant. Refuse placeholder IDs. For rewarded slots remember the SDK reward event for the active request, then call finish(true) once after verified completion and dismissal. Never infer a reward from dismissal alone. Finish false for skipped ads, errors, interstitials and SDK timeouts. Handle callbacks that arrive out of order. Ensure a stuck provider releases its busy state before the game timeout.
5. Review privacy notices and store data disclosures before any SDK initialization. Test with official test inventory on real devices, including cancellation, backgrounding, offline transitions and repeated callbacks. Never test by clicking live ads. Build, sign and distribute a new version with a higher version code.
