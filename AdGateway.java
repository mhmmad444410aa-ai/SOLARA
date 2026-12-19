package games.solara.light;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.os.Looper;
import android.os.Handler;
import java.util.concurrent.atomic.AtomicBoolean;

// Install only in the local, allowlisted game WebView. No SDK in offline builds.
final class AdGateway {
 static final boolean ENABLED=true;
 enum Slot {
  DOUBLE(""), REVIVE(""), COINS(""), TRIAL(""), BREAK("j91vkdc0mo");
  final String unit;
  Slot(String unit){this.unit=unit;}
 }
 interface Result {void finish(boolean earned);}
 interface Provider {
  // Thread-safe cached readiness: consent, availability, foreground and policy.
  boolean ready(Slot slot);
  // UI thread. Recheck eligibility. Finish once after dismissal or failure.
  void show(Slot slot,Result result);
  void destroy();
 }
 private final WebView view;
 private final Provider provider;
 private final Handler ui=new Handler(Looper.getMainLooper());
 private final AtomicBoolean busy=new AtomicBoolean();
 private volatile boolean closed;
 private AdGateway(WebView view,Provider provider){this.view=view;this.provider=provider;}
 static AdGateway install(WebView view,Provider provider){
  if(!ENABLED||provider==null)return null;
  AdGateway g=new AdGateway(view,provider);
  view.addJavascriptInterface(g,"SolaraAds");
  return g;
 }
 @JavascriptInterface public boolean ready(String name){
  try{
   Slot slot=Slot.valueOf(name);
   return ENABLED&&!closed&&!busy.get()&&!slot.unit.trim().isEmpty()&&provider.ready(slot);
  }catch(RuntimeException e){return false;}
 }
 @JavascriptInterface public boolean show(String name,int id){
  if(id<=0||!ready(name)||!busy.compareAndSet(false,true))return false;
  Slot slot=Slot.valueOf(name);
  ui.post(()->{
   if(closed)return;
   AtomicBoolean done=new AtomicBoolean();
   Result result=earned->{
    if(!done.compareAndSet(false,true))return;
    ui.post(()->{
     busy.set(false);
     if(!closed)view.evaluateJavascript("window.solaraAdDone("+id+","+(earned&&slot!=Slot.BREAK)+")",null);
    });
   };
   try{
    if(!view.hasWindowFocus()||!provider.ready(slot))result.finish(false);
    else provider.show(slot,result);
   }catch(RuntimeException e){result.finish(false);}
  });
  return true;
 }
 void destroy(){closed=true;view.removeJavascriptInterface("SolaraAds");provider.destroy();}
}
