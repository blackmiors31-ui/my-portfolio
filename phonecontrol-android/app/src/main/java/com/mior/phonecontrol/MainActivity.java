package com.mior.phonecontrol;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.widget.TextView;

public class MainActivity extends Activity {
    private TextView status;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        status = findViewById(R.id.status);
        refresh();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refresh();
    }

    private void refresh() {
        status.setText(PhoneControlService.isRunning()
                ? "Phone Control is ON. It can now control the phone."
                : "Phone Control is OFF. Tap step 1, then turn on Phone Control in the list.");
    }

    public void openSettings(View v) {
        startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
    }

    public void doBack(View v) { PhoneControlService.goBack(); }
    public void doHome(View v) { PhoneControlService.goHome(); }
    public void doScrollDown(View v) { PhoneControlService.scroll(false); }
    public void doScrollUp(View v) { PhoneControlService.scroll(true); }
}
