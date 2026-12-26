package com.wuwaiter.yogurtguide;

import android.app.Activity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.ClearTokenRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;

/**
 * 向使用者要 Google Drive 的 drive.file 權限（只能碰這個 App 自己建立的檔案），回傳短效的 access token。
 * Google 用套件名稱＋簽章 SHA-1 認得這個 App（Google Cloud 的 Android OAuth 用戶端），所以程式裡沒有任何金鑰。
 */
@CapacitorPlugin(name = "GoogleDriveAuth")
public class GoogleDriveAuthPlugin extends Plugin {

    private static final String DRIVE_FILE = "https://www.googleapis.com/auth/drive.file";

    private ActivityResultLauncher<IntentSenderRequest> consent;
    private PluginCall pending;

    @Override
    public void load() {
        consent = bridge.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), (result) -> {
            PluginCall call = pending;
            pending = null;
            if (call == null) return;
            if (result.getResultCode() != Activity.RESULT_OK) {
                call.reject("沒有完成 Google 授權。", "CANCELED");
                return;
            }
            try {
                resolve(call, Identity.getAuthorizationClient(getActivity()).getAuthorizationResultFromIntent(result.getData()));
            } catch (ApiException e) {
                fail(call, e);
            }
        });
    }

    /** 授權過就直接回傳 token；沒授權過會跳 Google 的選帳號與同意畫面。 */
    @PluginMethod
    public void authorize(PluginCall call) {
        if (pending != null) {
            call.reject("Google 授權畫面已經打開。", "BUSY");
            return;
        }
        AuthorizationRequest request = AuthorizationRequest.builder()
            .setRequestedScopes(Collections.singletonList(new Scope(DRIVE_FILE)))
            .build();
        Identity.getAuthorizationClient(getActivity())
            .authorize(request)
            .addOnSuccessListener((result) -> {
                if (!result.hasResolution()) {
                    resolve(call, result);
                    return;
                }
                pending = call;
                consent.launch(new IntentSenderRequest.Builder(result.getPendingIntent().getIntentSender()).build());
            })
            .addOnFailureListener((e) -> fail(call, e));
    }

    /** token 過期時從 Google Play 服務的快取清掉，下次 authorize 才會拿到新的。 */
    @PluginMethod
    public void clearToken(PluginCall call) {
        String token = call.getString("accessToken");
        if (token == null) {
            call.reject("缺 accessToken");
            return;
        }
        Identity.getAuthorizationClient(getActivity())
            .clearToken(ClearTokenRequest.builder().setToken(token).build())
            .addOnSuccessListener((unused) -> call.resolve())
            .addOnFailureListener((e) -> fail(call, e));
    }

    private void resolve(PluginCall call, AuthorizationResult result) {
        if (result.getAccessToken() == null || !result.getGrantedScopes().contains(DRIVE_FILE)) {
            call.reject("沒有允許存取 Google Drive。", "DENIED");
            return;
        }
        JSObject out = new JSObject();
        out.put("accessToken", result.getAccessToken());
        call.resolve(out);
    }

    private void fail(PluginCall call, Exception e) {
        int code = e instanceof ApiException ? ((ApiException) e).getStatusCode() : -1;
        if (code == CommonStatusCodes.CANCELED) {
            call.reject("沒有完成 Google 授權。", "CANCELED");
        } else if (code == CommonStatusCodes.DEVELOPER_ERROR) {
            call.reject("Google Cloud 還沒登記這個 App 的套件名稱與簽章 SHA-1。", "NOT_REGISTERED", e);
        } else {
            call.reject("Google 授權失敗：" + e.getMessage(), String.valueOf(code), e);
        }
    }
}
