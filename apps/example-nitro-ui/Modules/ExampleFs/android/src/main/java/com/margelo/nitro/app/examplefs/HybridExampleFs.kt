package com.margelo.nitro.app.examplefs

import android.app.Dialog
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.OpenableColumns
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import com.margelo.nitro.core.Promise
import com.margelo.nitro.renderer.AndroidHost
import java.io.ByteArrayOutputStream
import java.io.File
import java.math.BigInteger
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.Signature
import java.security.cert.X509Certificate
import java.security.spec.ECGenParameterSpec
import java.util.Date
import java.util.UUID
import javax.security.auth.x500.X500Principal
import kotlin.concurrent.thread

class HybridExampleFs : HybridExampleFsSpec() {
  private val mainHandler = Handler(Looper.getMainLooper())

  override fun getTempDirectory(): String {
    val dir = try {
      AndroidHost.context.cacheDir.absolutePath
    } catch (_: Throwable) {
      System.getProperty("java.io.tmpdir") ?: "/data/local/tmp"
    }
    return dir.trimEnd('/')
  }

  override fun getFileSize(path: String): Double {
    val file = File(path)
    return if (file.exists()) file.length().toDouble() else 0.0
  }

  override fun pickPdf(): Promise<PickedPdf?> {
    val promise = Promise<PickedPdf?>()
    mainHandler.post {
      val activity = try {
        AndroidHost.activity
      } catch (_: Throwable) {
        promise.resolve(null)
        return@post
      }
      val key = "examplefs-pick-pdf-${UUID.randomUUID()}"
      var launcher: ActivityResultLauncher<Array<String>>? = null
      launcher = activity.activityResultRegistry.register(
        key,
        ActivityResultContracts.OpenDocument()
      ) { uri: Uri? ->
        launcher?.unregister()
        if (uri == null) {
          promise.resolve(null)
          return@register
        }
        thread {
          try {
            val resolver = activity.contentResolver
            var displayName = "document.pdf"
            resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
              if (cursor.moveToFirst()) {
                val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                if (idx >= 0) {
                  displayName = cursor.getString(idx) ?: displayName
                }
              }
            }
            val dest = File(activity.cacheDir, "picked-${UUID.randomUUID()}.pdf")
            resolver.openInputStream(uri)?.use { input ->
              dest.outputStream().use { output -> input.copyTo(output) }
            }
            promise.resolve(
              PickedPdf(
                path = dest.absolutePath,
                name = displayName,
                sizeBytes = dest.length().toDouble()
              )
            )
          } catch (e: Throwable) {
            promise.reject(e)
          }
        }
      }
      launcher.launch(arrayOf("application/pdf"))
    }
    return promise
  }

  override fun shareFile(path: String): Promise<Unit> {
    val promise = Promise<Unit>()
    mainHandler.post {
      try {
        val activity = AndroidHost.activity
        val intent = Intent(Intent.ACTION_SEND).apply {
          type = "application/pdf"
          putExtra(Intent.EXTRA_SUBJECT, File(path).name)
          putExtra(Intent.EXTRA_TEXT, "Signed PDF saved at: $path")
        }
        activity.startActivity(Intent.createChooser(intent, "Share PDF"))
        promise.resolve(Unit)
      } catch (_: Throwable) {
        promise.resolve(Unit)
      }
    }
    return promise
  }

  override fun captureSignature(title: String?): Promise<String?> {
    val promise = Promise<String?>()
    mainHandler.post {
      val activity = try {
        AndroidHost.activity
      } catch (_: Throwable) {
        promise.resolve(null)
        return@post
      }

      var settled = false
      fun settle(result: String?) {
        if (!settled) {
          settled = true
          promise.resolve(result)
        }
      }

      val dialog = Dialog(activity)
      val root = LinearLayout(activity).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(40, 36, 40, 36)
        setBackgroundColor(Color.WHITE)
      }

      val titleView = TextView(activity).apply {
        text = title ?: "Draw Signature"
        textSize = 18f
        setTextColor(Color.rgb(24, 24, 27))
      }
      root.addView(titleView)

      val padView = SignatureCanvasView(activity).apply {
        layoutParams = LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          600
        ).apply {
          topMargin = 24
          bottomMargin = 24
        }
      }
      root.addView(padView)

      val buttonRow = LinearLayout(activity).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.END
      }
      val clearBtn = Button(activity).apply {
        text = "Clear"
        setOnClickListener { padView.clear() }
      }
      val cancelBtn = Button(activity).apply {
        text = "Cancel"
        setOnClickListener {
          dialog.dismiss()
          settle(null)
        }
      }
      val doneBtn = Button(activity).apply {
        text = "Use Signature"
        setOnClickListener {
          val base64 = padView.exportPngBase64()
          dialog.dismiss()
          settle(base64)
        }
      }
      buttonRow.addView(clearBtn)
      buttonRow.addView(cancelBtn)
      buttonRow.addView(doneBtn)
      root.addView(buttonRow)

      dialog.setContentView(root)
      dialog.setOnCancelListener { settle(null) }
      dialog.show()
    }
    return promise
  }

  override fun getOrCreateSigningCertificate(commonName: String): Promise<String> {
    return Promise.async {
      val cn = commonName.replace(",", " ").replace("=", " ").trim().ifBlank { "NitroUI Signer" }
      val principal = X500Principal("CN=$cn, O=NitroUI PDF Editor")
      val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }

      val existingCert = if (keyStore.containsAlias(KEY_ALIAS)) {
        keyStore.getCertificate(KEY_ALIAS) as? X509Certificate
      } else {
        null
      }

      if (existingCert == null || existingCert.subjectX500Principal != principal) {
        if (keyStore.containsAlias(KEY_ALIAS)) {
          keyStore.deleteEntry(KEY_ALIAS)
        }
        val now = System.currentTimeMillis()
        val spec = KeyGenParameterSpec.Builder(
          KEY_ALIAS,
          KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY
        )
          .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
          .setDigests(KeyProperties.DIGEST_NONE, KeyProperties.DIGEST_SHA256)
          .setCertificateSubject(principal)
          .setCertificateSerialNumber(BigInteger.valueOf(now))
          .setCertificateNotBefore(Date(now - 300_000L))
          .setCertificateNotAfter(Date(now + 1000L * 60 * 60 * 24 * 365 * 2))
          .build()

        KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, ANDROID_KEYSTORE).apply {
          initialize(spec)
        }.generateKeyPair()
      }

      val entry = keyStore.getEntry(KEY_ALIAS, null) as KeyStore.PrivateKeyEntry
      Base64.encodeToString(entry.certificate.encoded, Base64.NO_WRAP)
    }
  }

  override fun signDigest(digestBase64: String): Promise<String> {
    return Promise.async {
      val digestBytes = Base64.decode(digestBase64, Base64.DEFAULT)
      val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
      val entry = keyStore.getEntry(KEY_ALIAS, null) as? KeyStore.PrivateKeyEntry
        ?: error("No signing key initialized. Call getOrCreateSigningCertificate first.")
      val sigBytes = Signature.getInstance("NONEwithECDSA").run {
        initSign(entry.privateKey)
        update(digestBytes)
        sign()
      }
      Base64.encodeToString(sigBytes, Base64.NO_WRAP)
    }
  }

  companion object : HybridExampleFsSpec.Companion {
    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    private const val KEY_ALIAS = "nitroui_pdf_editor_demo_ec"

    override fun constructor() = HybridExampleFs()
  }
}

private class SignatureCanvasView(context: Context) : View(context) {
  private val strokes = mutableListOf<Path>()
  private var activePath: Path? = null
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.rgb(20, 36, 82)
    style = Paint.Style.STROKE
    strokeWidth = 9f
    strokeCap = Paint.Cap.ROUND
    strokeJoin = Paint.Join.ROUND
  }
  private val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.rgb(228, 228, 231)
    style = Paint.Style.STROKE
    strokeWidth = 3f
  }

  override fun onTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        val path = Path().apply { moveTo(event.x, event.y) }
        activePath = path
        strokes.add(path)
        invalidate()
        return true
      }
      MotionEvent.ACTION_MOVE -> {
        activePath?.lineTo(event.x, event.y)
        invalidate()
        return true
      }
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
        activePath = null
        invalidate()
        return true
      }
    }
    return super.onTouchEvent(event)
  }

  override fun onDraw(canvas: Canvas) {
    super.onDraw(canvas)
    canvas.drawColor(Color.rgb(250, 250, 250))
    canvas.drawRect(1f, 1f, width - 1f, height - 1f, borderPaint)
    for (stroke in strokes) {
      canvas.drawPath(stroke, paint)
    }
  }

  fun clear() {
    strokes.clear()
    activePath = null
    invalidate()
  }

  fun exportPngBase64(): String? {
    if (strokes.isEmpty() || width <= 0 || height <= 0) return null
    val bounds = RectF()
    val union = RectF()
    var hasBounds = false
    for (stroke in strokes) {
      stroke.computeBounds(bounds, true)
      if (!hasBounds) {
        union.set(bounds)
        hasBounds = true
      } else {
        union.union(bounds)
      }
    }
    if (!hasBounds || union.width() < 2f && union.height() < 2f) return null
    val pad = 24f
    val outW = (union.width() + pad * 2).toInt().coerceAtLeast(16)
    val outH = (union.height() + pad * 2).toInt().coerceAtLeast(16)
    val bitmap = Bitmap.createBitmap(outW, outH, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    canvas.translate(-union.left + pad, -union.top + pad)
    for (stroke in strokes) {
      canvas.drawPath(stroke, paint)
    }
    val stream = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
    bitmap.recycle()
    return Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
  }
}
