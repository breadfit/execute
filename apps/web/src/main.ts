import { mountTodoApp } from '@todo/core'
import { localStorageStorage } from './storage'

mountTodoApp(localStorageStorage)
