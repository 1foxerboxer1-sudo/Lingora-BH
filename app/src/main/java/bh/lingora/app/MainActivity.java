package bh.lingora.app;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.speech.RecognizerIntent;
import android.content.ActivityNotFoundException;
import org.json.JSONObject;
import java.util.ArrayList;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import java.util.Locale;
import android.net.Uri;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import com.google.mlkit.vision.text.TextRecognizer;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final int SPEECH_REQUEST = 4132;
    private static final int BACKUP_SAVE_REQUEST = 4133;
    private static final int BACKUP_OPEN_REQUEST = 4134;
    private static final int HOMEWORK_PHOTO_REQUEST = 4135;
    private String pendingBackupJson = null;
    private WebView view;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;

    public final class NativeSpeech {
        @JavascriptInterface
        public void speak(String text, String age, String gender, double rate) {
            if (text == null || text.length() > 1000) return;
            runOnUiThread(() -> {
                if (tts == null || !ttsReady) return;
                // Pitch is an approximation of the selected voice style, not an authentic child voice.
                float pitch = "child".equals(age)
                        ? ("male".equals(gender) ? 1.28f : 1.45f)
                        : ("male".equals(gender) ? 0.82f : 1.06f);
                tts.setPitch(pitch);
                tts.setSpeechRate((float)Math.max(.5, Math.min(1.3, rate)));
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "lingora-utterance");
            });
        }
        @JavascriptInterface
        public void listen() {
            runOnUiThread(() -> {
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                try { startActivityForResult(intent, SPEECH_REQUEST); }
                catch (ActivityNotFoundException ex) { sendSpeechError("No speech recognition app is installed"); }
                catch (Exception ex) { sendSpeechError("Speech service unavailable"); }
            });
        }
        @JavascriptInterface
        public boolean isAvailable() { return ttsReady; }
    }

    public final class NativeFiles {
        @JavascriptInterface public void importHomeworkPhoto() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                try { startActivityForResult(i, HOMEWORK_PHOTO_REQUEST); }
                catch(Exception ex) { fileError("تعذر فتح اختيار صورة الواجب"); }
            });
        }
        @JavascriptInterface public void exportJson(String json) {
            if (json == null || json.length() > 500000) return;
            runOnUiThread(() -> {
                pendingBackupJson = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, "LingoraBH-progress.json");
                try { startActivityForResult(i, BACKUP_SAVE_REQUEST); }
                catch(Exception ex) { fileError("تعذر فتح حفظ الملف"); }
            });
        }
        @JavascriptInterface public void importJson() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                try { startActivityForResult(i, BACKUP_OPEN_REQUEST); }
                catch(Exception ex) { fileError("تعذر فتح اختيار الملف"); }
            });
        }
    }
    private void fileError(String text) {
        if (view != null) view.evaluateJavascript("backupStatus("+JSONObject.quote(text)+")",null);
    }
    private void handleFileResult(int requestCode, int resultCode, Intent data) {
        if (resultCode != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        try {
            if (requestCode == BACKUP_SAVE_REQUEST && pendingBackupJson != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                    if (out == null) throw new Exception("No output stream");
                    out.write(pendingBackupJson.getBytes(StandardCharsets.UTF_8));
                }
                fileError("تم حفظ النسخة الاحتياطية");
            } else if (requestCode == BACKUP_OPEN_REQUEST) {
                try(InputStream in = getContentResolver().openInputStream(uri);
                    ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
                    if(in == null) throw new Exception("No input stream");
                    byte[] part = new byte[4096];int n;
                    while ((n = in.read(part)) != -1) {
                        if (buffer.size() + n > 500000) throw new Exception("Backup too large");
                        buffer.write(part,0,n);
                    }
                    String json = new String(buffer.toByteArray(), StandardCharsets.UTF_8);
                    if(view != null) view.evaluateJavascript("restoreProgressJson("+JSONObject.quote(json)+")",null);
                }
            }
        }catch(Exception e){fileError("تعذر قراءة أو حفظ النسخة الاحتياطية");}
        finally {pendingBackupJson=null;}
    }

    private void handleHomeworkPhoto(Intent data) {
        if (data == null || data.getData() == null) return;
        final TextRecognizer recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        try {
            InputImage image = InputImage.fromFilePath(this, data.getData());
            recognizer.process(image).addOnSuccessListener(result -> {
                String found = result.getText().replaceAll("\\s+", " ").trim();
                if (found.length() > 220) found = found.substring(0,220).trim();
                if (view != null) {
                    if (found.isEmpty()) fileError("لم أجد نصًا إنجليزيًا واضحًا في الصورة");
                    else view.evaluateJavascript("homeworkTextRecognized("+JSONObject.quote(found)+")", null);
                }
            }).addOnFailureListener(error -> fileError("تعذر تحليل صورة الواجب محليًا"))
              .addOnCompleteListener(task -> recognizer.close());
        } catch (Exception ex) {
            recognizer.close();
            fileError("الصورة غير قابلة للقراءة");
        }
    }

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        tts = new TextToSpeech(getApplicationContext(), status -> {
            if (status == TextToSpeech.SUCCESS && tts != null) {
                int result = tts.setLanguage(Locale.US);
                ttsReady = result != TextToSpeech.LANG_MISSING_DATA && result != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });
        view = new WebView(this);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
                return !"file:///android_asset/index.html".equals(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView web, String url) {
                return !"file:///android_asset/index.html".equals(url);
            }
        });
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        view.addJavascriptInterface(new NativeSpeech(), "LingoraSpeech");
        view.addJavascriptInterface(new NativeFiles(), "LingoraFiles");
        setContentView(view);
        view.loadUrl("file:///android_asset/index.html");
    }
    private void sendSpeechError(String message) {
        if (view != null) view.evaluateJavascript("recognitionError(" + JSONObject.quote(message) + ")", null);
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == HOMEWORK_PHOTO_REQUEST) { if (resultCode == RESULT_OK) handleHomeworkPhoto(data); return; }
        if (requestCode == BACKUP_SAVE_REQUEST || requestCode == BACKUP_OPEN_REQUEST) { handleFileResult(requestCode, resultCode, data); return; }
        if (requestCode != SPEECH_REQUEST) return;
        if (resultCode == RESULT_OK && data != null) {
            ArrayList<String> results = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (results != null && !results.isEmpty() && view != null) {
                String heard = results.get(0);
                view.evaluateJavascript("recognitionResult(" + JSONObject.quote(heard) + ")", null);
                return;
            }
        }
        sendSpeechError("No speech was recognized or the request was cancelled");
    }
    @Override public void onBackPressed() {
        if (view == null) { super.onBackPressed(); return; }
        // The UI is single-page and uses client-side routes rather than WebView history.
        view.evaluateJavascript("androidBack()", result -> {
            if ("false".equals(result)) finish();
        });
    }
    @Override public void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); tts = null; }
        if (view != null) { view.destroy(); view = null; }
        super.onDestroy();
    }
}
