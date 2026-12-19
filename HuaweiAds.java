package games.solara.light;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.Gravity;
import android.widget.LinearLayout;
import com.huawei.hms.ads.*;
import com.huawei.hms.ads.banner.BannerView;

final class HuaweiAds implements AdGateway.Provider {
 private static final String BANNER="y8th6icysr";
 private final Activity activity;
 private final Handler ui=new Handler(Looper.getMainLooper());
 private final LinearLayout column;
 private BannerView banner;
 private InterstitialAd full;
 private AdGateway.Result pending;
 private volatile boolean loaded,active,closed;
 private boolean started,visible;
 private int failures;
 private final Runnable retry=this::loadFull;
 private final Runnable timeout=()->finish(full);
 private final Runnable retryBanner=this::loadBanner;

 HuaweiAds(Activity a,LinearLayout c){activity=a;column=c;}
 private int dp(int v){return Math.round(v*activity.getResources().getDisplayMetrics().density);}
 private AdParam request(){
  return new AdParam.Builder().setNonPersonalizedAd(1).setHwNonPersonalizedAd(1)
    .setThirdNonPersonalizedAd(1).build();
 }
 void start(){
  if(closed||started||!active)return;
  try{
   HwAds.setRequestOptions(new RequestOptions.Builder().setNonPersonalizedAd(1)
    .setHwNonPersonalizedAd(1).setThirdNonPersonalizedAd(1).setRequestLocation(false).build());
   HwAds.init(activity);
   started=true;loadBanner();loadFull();
  }catch(RuntimeException|LinkageError unavailable){loaded=false;}
 }
 private void loadBanner(){
  if(closed||!active||banner!=null||column.getWidth()<dp(320))return;
  try{
   final BannerView b=new BannerView(activity);
   banner=b;b.setVisibility(View.GONE);
   LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(dp(320),dp(50));
   p.gravity=Gravity.CENTER_HORIZONTAL;p.topMargin=dp(10);
   column.addView(b,p);
   b.setAdId(BANNER);b.setBannerAdSize(BannerAdSize.BANNER_SIZE_320_50);
   b.setAdListener(new AdListener(){
    public void onAdLoaded(){ui.post(()->{if(b==banner&&!closed){visible=true;layout();}});}
    public void onAdFailed(int code){ui.post(()->{if(b==banner)dropBanner(true);});}
    public void onAdClosed(){ui.post(()->{if(b==banner)dropBanner(false);});}
   });
   b.loadAd(request());
  }catch(RuntimeException|LinkageError e){dropBanner(true);}
 }
 void layout(){
  if(banner==null||closed)return;
  boolean fits=column.getWidth()-column.getPaddingLeft()-column.getPaddingRight()>=dp(320)
    &&column.getHeight()-column.getPaddingTop()-column.getPaddingBottom()>=dp(352);
  banner.setVisibility(visible&&fits?View.VISIBLE:View.GONE);
 }
 private void dropBanner(boolean again){
  BannerView old=banner;banner=null;visible=false;
  if(old!=null){column.removeView(old);try{old.destroy();}catch(RuntimeException|LinkageError ignored){}}
  ui.removeCallbacks(retryBanner);
  if(again&&!closed)ui.postDelayed(retryBanner,90000);
 }
 private void loadFull(){
  if(closed||!active||full!=null)return;
  try{
   final InterstitialAd ad=new InterstitialAd(activity);
   full=ad;ad.setAdId(AdGateway.Slot.BREAK.unit);
   ad.setAdListener(new AdListener(){
    public void onAdLoaded(){ui.post(()->{if(!closed&&full==ad){loaded=true;failures=0;}});}
    public void onAdClosed(){ui.post(()->finish(ad));}
    public void onAdFailed(int code){ui.post(()->{if(full==ad){failures++;finish(ad);}});}
   });
   ad.loadAd(request());
  }catch(RuntimeException|LinkageError e){failures++;finish(full);}
 }
 private void finish(InterstitialAd source){
  if(closed||full!=source)return;
  loaded=false;full=null;ui.removeCallbacks(timeout);
  AdGateway.Result result=pending;pending=null;
  if(result!=null)result.finish(false);
  ui.removeCallbacks(retry);ui.postDelayed(retry,failures>0?90000:5000);
 }
 public boolean ready(AdGateway.Slot slot){
  return slot==AdGateway.Slot.BREAK&&active&&!closed&&loaded;
 }
 public void show(AdGateway.Slot slot,AdGateway.Result result){
  if(!ready(slot)||full==null||pending!=null){result.finish(false);return;}
  loaded=false;pending=result;
  try{
   if(!full.isLoaded()){finish(full);return;}
   ui.postDelayed(timeout,80000);
   full.show(activity);
  }catch(RuntimeException|LinkageError e){finish(full);}
 }
 void resume(){
  active=true;
  if(!started){column.post(this::start);return;}
  try{if(banner!=null)banner.resume();}catch(RuntimeException|LinkageError e){dropBanner(true);}
  if(full==null){ui.removeCallbacks(retry);loadFull();}
 }
 void pause(){
  active=false;
  try{if(banner!=null)banner.pause();}catch(RuntimeException|LinkageError ignored){}
 }
 public void destroy(){closed=true;loaded=false;ui.removeCallbacksAndMessages(null);dropBanner(false);pending=null;full=null;}
}
