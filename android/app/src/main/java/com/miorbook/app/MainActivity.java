package com.miorbook.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.telephony.SmsManager;
import android.webkit.*;
import android.widget.Toast;
import java.util.ArrayList;

public class MainActivity extends Activity {
  static final String HOME = "https://blackmiors31-ui.github.io/my-portfolio/";
  static final String LOCAL = "file:///android_asset/";
  private WebView web;
  private ValueCallback<Uri[]> picker;
  private PermissionRequest micRequest;
  private String[] smsTo;
  private String smsBody;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String url = u.toString();
        if ("sms".equals(u.getScheme())) {
          if (r.isForMainFrame() && trusted(v.getUrl())) askSms(url);
          return true;
        }
        if (!r.isForMainFrame() || url.startsWith(HOME) || url.startsWith(LOCAL)) return false;
        String host = u.getHost() == null ? "" : u.getHost();
        if (host.equals("paychangu.com") || host.endsWith(".paychangu.com")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { toast("Cannot open that link"); }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame() && !r.getUrl().toString().startsWith(LOCAL)) v.loadUrl(LOCAL + "sms.html");
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        Intent i = p.createIntent();
        if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, 1); } catch (Exception e) { picker = null; return false; }
        return true;
      }
      @Override public void onPermissionRequest(final PermissionRequest request) {
        runOnUiThread(new Runnable() { public void run() {
          boolean ours = request.getOrigin().toString().startsWith("https://blackmiors31-ui.github.io");
          boolean audio = false;
          for (String x : request.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
          if (!ours || !audio) { request.deny(); return; }
          if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
          } else {
            micRequest = request;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 2);
          }
        }});
      }
    });
    web.loadUrl(HOME);
  }

  private boolean trusted(String url) {
    return url != null && (url.startsWith(HOME) || url.startsWith(LOCAL));
  }

  private void askSms(String url) {
    String raw = url.substring(4);
    int q = raw.indexOf('?');
    String numbers = Uri.decode(q < 0 ? raw : raw.substring(0, q));
    int b = raw.indexOf("body=");
    smsBody = b < 0 ? "" : Uri.decode(raw.substring(b + 5));
    ArrayList<String> list = new ArrayList<>();
    for (String n : numbers.split(",")) if (n.matches("\\+?[0-9]{3,15}")) list.add(n);
    if (list.isEmpty()) { toast("No valid number"); return; }
    if (smsBody.trim().isEmpty()) { toast("Write a message first"); return; }
    if (list.size() > 20) { toast("Send to 20 people at most at a time"); return; }
    smsTo = list.toArray(new String[0]);
    String who = list.size() == 1 ? list.get(0) : list.size() + " people";
    new AlertDialog.Builder(this)
      .setTitle("Send SMS to " + who + "?")
      .setMessage(smsBody + "\n\nYour network charges airtime for each SMS.")
      .setNegativeButton("Cancel", null)
      .setPositiveButton("Send", (d, w) -> {
        if (checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED) sendSms();
        else requestPermissions(new String[]{Manifest.permission.SEND_SMS}, 3);
      })
      .show();
  }

  private void sendSms() {
    try {
      SmsManager m = SmsManager.getDefault();
      for (String n : smsTo) m.sendMultipartTextMessage(n, null, m.divideMessage(smsBody), null, null);
      toast("SMS is being sent");
    } catch (Exception e) {
      toast("SMS failed. Check your SIM and airtime.");
    }
  }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    boolean ok = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED;
    if (code == 2 && micRequest != null) {
      if (ok) micRequest.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else micRequest.deny();
      micRequest = null;
    }
    if (code == 3) { if (ok) sendSms(); else toast("SMS permission was not allowed"); }
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    if (code != 1 || picker == null) return;
    Uri[] out = null;
    if (result == RESULT_OK && data != null) {
      if (data.getClipData() != null) {
        out = new Uri[data.getClipData().getItemCount()];
        for (int i = 0; i < out.length; i++) out[i] = data.getClipData().getItemAt(i).getUri();
      } else if (data.getData() != null) {
        out = new Uri[]{data.getData()};
      }
    }
    picker.onReceiveValue(out);
    picker = null;
  }

  @Override public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }

  private void toast(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }
}
