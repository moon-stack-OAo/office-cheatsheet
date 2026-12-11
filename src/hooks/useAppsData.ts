import {useEffect, useState} from 'react'
import {apps as builtInApps} from '../data'
import {loadAppsFromJson} from '../data/loadJson'
import type {AppData} from '../types'

/** 优先加载 public/data/*.json；失败静默回退内置数据 */
export function useAppsData() {
  const [apps, setApps] = useState<AppData[]>(builtInApps)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    loadAppsFromJson()
      .then((data) => { if (!cancelled) setApps(data) })
      .catch(() => { /* 回退到内置 apps */ })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return { apps, loading }
}
