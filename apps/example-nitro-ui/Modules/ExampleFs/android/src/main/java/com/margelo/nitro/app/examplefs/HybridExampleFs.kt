package com.margelo.nitro.app.examplefs

import com.margelo.nitro.NitroModules

class HybridExampleFs : HybridExampleFsSpec() {
  override fun getTempDirectory(): String {
    val ctx = NitroModules.applicationContext
    val dir = ctx?.cacheDir?.absolutePath ?: System.getProperty("java.io.tmpdir") ?: "/data/local/tmp"
    return dir.trimEnd('/')
  }

  companion object : HybridExampleFsSpec.Companion {
    override fun constructor() = HybridExampleFs()
  }
}
