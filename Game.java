package games.solara.light;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.IOException;
public final class Game extends Activity {
 private WebView web;
 private AdGateway ads;
 private HuaweiAds huawei;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  web=new WebView(this);
  web.setBackgroundColor(0xff081627);
  WebSettings s=web.getSettings();
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String url=r.getUrl().toString();
    for(String name:new String[]{"index.html","ui.js","three.js","ads.js"}){
     if(url.equals("https://appassets.androidplatform.net/"+name)){
      try{return new WebResourceResponse(name.endsWith(".js")?"application/javascript":"text/html","UTF-8",getAssets().open(name));}
      catch(IOException ignored){break;}
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  android.widget.LinearLayout frame=new android.widget.LinearLayout(this);
  frame.setOrientation(android.widget.LinearLayout.VERTICAL);
  frame.addView(web,new android.widget.LinearLayout.LayoutParams(-1,0,1));
  frame.setBackgroundColor(0xff081627);
  frame.setOnApplyWindowInsetsListener((v,insets)->{
   v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
   return insets;
  });
  setContentView(frame);
  huawei=new HuaweiAds(this,frame);
  frame.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->huawei.layout());
  ads=AdGateway.install(web,huawei);
  web.loadUrl("https://appassets.androidplatform.net/index.html");
 }
 @Override protected void onPause(){huawei.pause();web.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();web.onResume();huawei.resume();}
 @Override protected void onDestroy(){if(ads!=null)ads.destroy();setContentView(new android.view.View(this));web.destroy();super.onDestroy();}
}
