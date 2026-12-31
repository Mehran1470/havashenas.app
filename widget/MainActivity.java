package com.havashenas.hormozgan;

import android.Manifest;
import android.view.View;
import android.content.Intent;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.provider.Settings;
import android.os.Build;
import android.os.Bundle;
import android.app.NotificationChannel;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

import org.json.JSONArray;
import org.json.JSONObject;

import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Scanner;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(CityWidgetPlugin.class);
        super.onCreate(savedInstanceState);

        // targetSdk 36 forces edge-to-edge on Android 15+. Keep the page below the status bar
        // and above the navigation bar / keyboard, like before.
        View content = findViewById(android.R.id.content);
        if (content != null) {
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
                Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
                return WindowInsetsCompat.CONSUMED;
            });
        }
        getWindow().getDecorView().setBackgroundColor(0xFF0A1628);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1001);
            }
        }

        Intent serviceIntent = new Intent(this, WeatherNotificationService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent);
        } else {
            startService(serviceIntent);
        }

        // Hourly check for dangerous sea and weather conditions, also while the app is closed.
        JobScheduler scheduler = (JobScheduler) getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (scheduler != null && scheduler.getPendingJob(7001) == null) {
            scheduler.schedule(new JobInfo.Builder(7001, new ComponentName(this, AlertJob.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(60 * 60 * 1000L)
                    .build());
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        askForLiveUpdatesOnce();
    }

    /** Android 16+: once, open the page where the user can switch on Live updates (Now Bar) for this app. */
    private void askForLiveUpdatesOnce() {
        if (Build.VERSION.SDK_INT < 36) return;
        try {
            SharedPreferences prefs = getSharedPreferences("havashenas_widget", Context.MODE_PRIVATE);
            if (prefs.getBoolean("asked_live_updates", false)) return;
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm == null || nm.canPostPromotedNotifications()) return;
            prefs.edit().putBoolean("asked_live_updates", true).apply();
            String action = Settings.ACTION_APP_NOTIFICATION_SETTINGS;
            try {
                action = (String) Settings.class.getField("ACTION_MANAGE_APP_PROMOTED_NOTIFICATIONS").get(null);
            } catch (Throwable ignored) {
            }
            Intent i = new Intent(action).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
            startActivity(i);
        } catch (Throwable ignored) {
        }
    }

    public static class AlertJob extends JobService {
        @Override
        public boolean onStartJob(final JobParameters params) {
            new Thread(() -> {
                try {
                    check();
                } catch (Throwable ignored) {
                }
                jobFinished(params, false);
            }).start();
            return true;
        }

        @Override
        public boolean onStopJob(JobParameters params) {
            return true;
        }

        private JSONObject get(String address) throws Exception {
            HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            try (Scanner s = new Scanner(c.getInputStream(), "UTF-8").useDelimiter("\\A")) {
                return new JSONObject(s.next()).getJSONObject("hourly");
            } finally {
                c.disconnect();
            }
        }

        private double max(JSONObject hourly, String key) {
            JSONArray a = hourly.optJSONArray(key);
            double m = 0;
            for (int i = 0; a != null && i < a.length(); i++) m = Math.max(m, a.optDouble(i, 0));
            return m;
        }

        private void check() throws Exception {
            SharedPreferences prefs = getSharedPreferences("havashenas_widget", Context.MODE_PRIVATE);
            if (!prefs.getBoolean("notif_enabled", true)) return;
            String query = "latitude=" + prefs.getString("city_lat", "27.1832")
                    + "&longitude=" + prefs.getString("city_lon", "56.2666") + "&timezone=auto&forecast_hours=12";
            JSONObject wx = get("https://api.open-meteo.com/v1/forecast?" + query
                    + "&wind_speed_unit=kn&hourly=wind_speed_10m,wind_gusts_10m,weather_code");
            double wind = max(wx, "wind_speed_10m"), gust = max(wx, "wind_gusts_10m"), wave = 0;
            try {
                wave = max(get("https://marine-api.open-meteo.com/v1/marine?" + query + "&hourly=wave_height&cell_selection=sea"), "wave_height");
            } catch (Exception ignored) {
            }

            String types = "", text = "";
            if (wave >= 1.5) {
                types += "w";
                text += "موج تا " + Math.round(wave * 10) / 10.0 + " متر. ";
            }
            if (wind >= 27 || gust >= 34) {
                types += "v";
                text += "باد تا " + Math.round(wind) + " و تندباد تا " + Math.round(gust) + " گره. ";
            }
            if (max(wx, "weather_code") >= 95) {
                types += "t";
                text += "احتمال رعدوبرق. ";
            }
            if (types.isEmpty()) return;
            long now = System.currentTimeMillis();
            if (types.equals(prefs.getString("alert_types", "")) && now - prefs.getLong("alert_time", 0) < 6 * 3600 * 1000L) return;

            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                nm.createNotificationChannel(new NotificationChannel("hs_alerts", "هشدار هوا و دریا", NotificationManager.IMPORTANCE_HIGH));
            }
            PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
            String body = text + "(۱۲ ساعت آینده، پیش‌بینی مدل؛ هشدار رسمی را هم ببینید)";
            nm.notify(7001, new NotificationCompat.Builder(this, "hs_alerts")
                    .setSmallIcon(getApplicationInfo().icon)
                    .setContentTitle("⚠️ هشدار: " + prefs.getString("city_name", "بندرعباس"))
                    .setContentText(text)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setContentIntent(open)
                    .setAutoCancel(true)
                    .build());
            prefs.edit().putString("alert_types", types).putLong("alert_time", now).apply();
        }
    }
}
