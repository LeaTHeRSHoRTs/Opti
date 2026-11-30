/** 
 * Shorthand for `unknown`
 * @opti
 * @since 1.0.0
 */
type _ = unknown;

/** 
 * Used as a placeholder type (is the type `any` underneath)
 * @opti
 * @since 1.0.0
 */
// oxlint-disable-next-line @typescript-eslint/no-explicit-any
type placeholder<T = _, U = _, V = _, W = _, X = _, Y = _, Z = _> = any;

/**
 * Detects if the type T matches any
 * @opti
 * @since 1.0.0
 */
type IsAny<T> = 0 extends (1 & T) ? true : false;

/** 
 * Represents a key in a key-value object
 * @opti
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Key = keyof any;

/** 
 * Type representation of the `globalThis` variable
 * @opti
 * @since 1.0.0
 */
type GlobalThis = typeof globalThis;

/** 
 * Represents any possible integer (union of bigint and number)
 * @opti
 * @since 1.0.0
 */
type int = number | bigint;

/** 
 * Shortcut for `Record<string, T>`
 * @opti
 * @since 1.0.0
 */
type StringRecord<T> = Record<string, T>;

/** 
 * Extract all strings from type `T`
 * @opti
 * @since 1.0.0
 */
type Stringed<T> = Extract<T, string>;

/** 
 * Construct a type with a set of properties K of type T, all of which are optional
 * @opti
 * @since 1.0.0
 */
type PartialRecord<K extends Key, T> = Partial<Record<K, T>>;

/**
 * Gets all the writable keys of an object
 * @opti
 * @since 1.0.0
 */
type WritableOnly<T> = Pick<T, Obj.Writable<T>>;

/** 
 * Filters an object `U` by type `T`
 * @opti
 * @since 1.0.0
 */
type Only<T, U> = { [K in keyof T as T[K] extends U ? K : never]: T[K] };

/** 
 * Makes a raw type defined (not undefined). Does not make object values not undefined
 * @opti
 * @since 1.0.0
 */
type Defined<T> = Exclude<T, undefined>;

/** 
 * Objects that have a `size` or `length` property
 * @opti
 * @since 1.0.0
 */
type Sized = { size: number } | { length: number };

/** 
 * Unboxes Object types to primitives
 * @opti
 * @since 1.0.0
 */
type Unboxed<T> =
    T extends readonly [infer First, ...infer Rest]
        ? [Unboxed<First>, ...Unboxed<Rest>]
        : T extends new (...args: unknown[]) => infer R
            ? Unboxed<R>
            : T extends StringConstructor ? string
                : T extends NumberConstructor ? number
                    : T extends BooleanConstructor ? boolean
                        : T extends SymbolConstructor ? symbol
                            : T;

/** 
 * Used for widening type literals to their respective parent types 
 * @opti
 * @since 1.0.0
 * @example
 * type WidenedString = Widen<'myStringLiteral'> // WidenedString is of type string, not of type 'myStringLiteral'
 */
type Widen<T> = 
    T extends string ? string :
        T extends number ? number :
            T extends boolean ? boolean :
                T extends symbol ? symbol :
                    T;

/** 
 * A union of the primitive js types, in string form
 * @opti
 * @since 1.0.0
 */
type Primitive =
  | 'undefined'
  | 'object'
  | 'boolean'
  | 'number'
  | 'string'
  | 'function'
  | 'symbol'
  | 'bigint';

/** 
 * Parses a string to one of the primitive js types, or never if the string does not correspond to a primitive type
 * @opti
 * @since 1.0.0
 */
type TypeOf<T extends string> =
    T extends 'string' ? string :
        T extends 'number' ? number :
            T extends 'bigint' ? bigint :
                T extends 'boolean' ? boolean :
                    T extends 'symbol' ? symbol :
                        T extends 'undefined' ? undefined :
                            T extends 'function' ? Func :
                                T extends 'object' ? object | null :
                                    never;

/**
 * Computes the empty version of `T`
 * @opti
 * @since 1.0.0
 */
type Empty<T> =
    T extends string ? T & '' :
        T extends number ? T :
            T extends boolean ? T & false :
                T extends null | undefined ? T :
                    T extends unknown[] ? T & { length: 0 } :
                        T extends Map<infer K, unknown> ? T & Map<K, never> :
                            T extends Set<unknown> ? T & Set<never> :
                                T extends Record<Key, unknown> ? T & Record<Key, never> :
                                    T;

// Elements
/** 
 * Represents a HTML tag in string form
 * @opti
 * @since 1.0.0
 */
type HTMLTag = keyof HTMLElementTagNameMap;

/** 
 * Represents a HTML tag that cannot contain children in string format
 * @opti
 * @since 1.0.0
 */
type VoidHTMLTag = 'area' | 'base' | 'br' | 'col' | 'embed' | 'hr' | 'img' | 'input' | 'link' | 'meta' | 'source' | 'track' | 'wbr';

/** 
 * Represents a SVG tag in string form
 * @opti
 * @since 1.0.0
 */
type SVGTag = keyof SVGElementTagNameMap;

/** 
 * Represents a MathML tag in string form
 * @opti
 * @since 1.0.0
 */
type MathMLTag = keyof MathMLElementTagNameMap;

/** 
 * Gets the type of a `HTMLElement` from a string
 * @opti
 * @since 1.0.0
 */
type HTMLElementOf<T extends string> =
    T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] :
        HTMLElement;

/** 
 * Gets the type of a `SVGElement` from a string
 * @opti
 * @since 1.0.0
 */
type SVGElementOf<T extends keyof SVGElementTagNameMap> =
    SVGElementTagNameMap[T];

/** 
 * Gets the type of a `MathMLElement` from a string
 * @opti
 * @since 1.0.0
 */
type MathMLElementOf<T extends keyof MathMLElementTagNameMap> =
    MathMLElementTagNameMap[T];

/** 
 * Extract tag name from element type for HTMLElement
 * @opti
 * @since 1.0.0
 */
type HTMLElementTagNameOf<T extends HTMLElement> = {
    [K in keyof HTMLElementTagNameMap | keyof HTMLElementDeprecatedTagNameMap]:
    K extends keyof HTMLElementTagNameMap
        ? HTMLElementTagNameMap[K] extends T ? K : never
        : K extends keyof HTMLElementDeprecatedTagNameMap
            ? HTMLElementDeprecatedTagNameMap[K] extends T ? K : never
            : never
}[keyof HTMLElementTagNameMap | keyof HTMLElementDeprecatedTagNameMap];

/** 
 * Extract tag name from element type for SGVElement
 * @opti
 * @since 1.0.0
 */
type SVGElementTagNameOf<T extends SVGElement> = {
    [K in keyof SVGElementTagNameMap]: SVGElementTagNameMap[K] extends T ? K : never;
}[keyof SVGElementTagNameMap];

/** 
 * Extract tag name from element type for MathMLElement
 * @opti
 * @since 1.0.0
 */
type MathMLElementTagNameOf<T extends MathMLElement> = {
    [K in keyof MathMLElementTagNameMap]: MathMLElementTagNameMap[K] extends T ? K : never;
}[keyof MathMLElementTagNameMap];

/**
 * Represents a function for an event listener
 * @opti
 * @since 1.0.0
 */
type EventFunc<T, K extends keyof EventMapOf<T> = keyof EventMapOf<T>> = (this: T, e: EventMapOf<T>[K]) => void;

/** 
 * Gets the event map for the specified object 
 * @opti
 * @since 1.0.0
 */
type EventMapOf<T> =
    T extends HTMLVideoElement ? HTMLVideoElementEventMap :
        T extends HTMLMediaElement ? HTMLMediaElementEventMap :
            T extends HTMLBodyElement ? HTMLBodyElementEventMap :
                T extends HTMLFrameSetElement ? HTMLFrameSetElementEventMap :
                    T extends HTMLElement ? HTMLElementEventMap :
                        T extends SVGSVGElement ? SVGSVGElementEventMap :
                            T extends SVGElement ? SVGElementEventMap :
                                T extends ShadowRoot ? ShadowRootEventMap :
                                    T extends Document ? DocumentEventMap :
                                        T extends Window & GlobalThis ? WindowEventMap :
                                            T extends Worker ? WorkerEventMap :
                                                T extends ServiceWorker ? ServiceWorkerEventMap :
                                                    T extends ServiceWorkerRegistration ? ServiceWorkerRegistrationEventMap :
                                                        T extends ServiceWorkerContainer ? ServiceWorkerContainerEventMap :
                                                            T extends RTCPeerConnection ? RTCPeerConnectionEventMap :
                                                                T extends RTCDataChannel ? RTCDataChannelEventMap :
                                                                    T extends RTCDTMFSender ? RTCDTMFSenderEventMap :
                                                                        T extends RTCDtlsTransport ? RTCDtlsTransportEventMap :
                                                                            T extends RTCIceTransport ? RTCIceTransportEventMap :
                                                                                T extends RTCSctpTransport ? RTCSctpTransportEventMap :
                                                                                    T extends AudioScheduledSourceNode ? AudioScheduledSourceNodeEventMap :
                                                                                        T extends AudioWorkletNode ? AudioWorkletNodeEventMap :
                                                                                            T extends ScriptProcessorNode ? ScriptProcessorNodeEventMap :
                                                                                                T extends BaseAudioContext ? BaseAudioContextEventMap :
                                                                                                    T extends OfflineAudioContext ? OfflineAudioContextEventMap :
                                                                                                        T extends AudioDecoder ? AudioDecoderEventMap :
                                                                                                            T extends AudioEncoder ? AudioEncoderEventMap :
                                                                                                                T extends VideoDecoder ? VideoDecoderEventMap :
                                                                                                                    T extends VideoEncoder ? VideoEncoderEventMap :
                                                                                                                        T extends FontFaceSet ? FontFaceSetEventMap :
                                                                                                                            T extends PaymentRequest ? PaymentRequestEventMap :
                                                                                                                                T extends PaymentResponse ? PaymentResponseEventMap :
                                                                                                                                    T extends MediaDevices ? MediaDevicesEventMap :
                                                                                                                                        T extends MediaStream ? MediaStreamEventMap :
                                                                                                                                            T extends MediaStreamTrack ? MediaStreamTrackEventMap :
                                                                                                                                                T extends MediaRecorder ? MediaRecorderEventMap :
                                                                                                                                                    T extends MediaSource ? MediaSourceEventMap :
                                                                                                                                                        T extends MessagePort ? MessagePortEventMap :
                                                                                                                                                            T extends MessageEventTarget<_> ? MessageEventTargetEventMap :
                                                                                                                                                                T extends BroadcastChannel ? BroadcastChannelEventMap :
                                                                                                                                                                    T extends WebSocket ? WebSocketEventMap :
                                                                                                                                                                        T extends NavigationHistoryEntry ? NavigationHistoryEntryEventMap :
                                                                                                                                                                            T extends Notification ? NotificationEventMap :
                                                                                                                                                                                T extends Performance ? PerformanceEventMap :
                                                                                                                                                                                    T extends VisualViewport ? VisualViewportEventMap :
                                                                                                                                                                                        T extends ScreenOrientation ? ScreenOrientationEventMap :
                                                                                                                                                                                            T extends RemotePlayback ? RemotePlaybackEventMap :
                                                                                                                                                                                                T extends WakeLockSentinel ? WakeLockSentinelEventMap :
                                                                                                                                                                                                    T extends TextTrackCue ? TextTrackCueEventMap :
                                                                                                                                                                                                        T extends TextTrack ? TextTrackEventMap :
                                                                                                                                                                                                            T extends TextTrackList ? TextTrackListEventMap :
                                                                                                                                                                                                                T extends SpeechSynthesisUtterance ? SpeechSynthesisUtteranceEventMap :
                                                                                                                                                                                                                    T extends SpeechSynthesis ? SpeechSynthesisEventMap :
                                                                                                                                                                                                                        T extends MathMLElement ? MathMLElementEventMap :
                                                                                                                                                                                                                            T extends IDBOpenDBRequest ? IDBOpenDBRequestEventMap :
                                                                                                                                                                                                                                T extends IDBDatabase ? IDBDatabaseEventMap :
                                                                                                                                                                                                                                    T extends IDBTransaction ? IDBTransactionEventMap :
                                                                                                                                                                                                                                        T extends IDBRequest ? IDBRequestEventMap :
                                                                                                                                                                                                                                            T extends XMLHttpRequest ? XMLHttpRequestEventMap :
                                                                                                                                                                                                                                                T extends XMLHttpRequestEventTarget ? XMLHttpRequestEventTargetEventMap :
                                                                                                                                                                                                                                                    T extends FileReader ? FileReaderEventMap :
                                                                                                                                                                                                                                                        T extends MediaQueryList ? MediaQueryListEventMap :
                                                                                                                                                                                                                                                            T extends EventSource ? EventSourceEventMap :
                                                                                                                                                                                                                                                                T extends PermissionStatus ? PermissionStatusEventMap :
                                                                                                                                                                                                                                                                    T extends Animation ? AnimationEventMap :
                                                                                                                                                                                                                                                                        T extends MIDIAccess ? MIDIAccessEventMap :
                                                                                                                                                                                                                                                                            T extends MIDIInput ? MIDIInputEventMap :
                                                                                                                                                                                                                                                                                T extends MIDIPort ? MIDIPortEventMap :
                                                                                                                                                                                                                                                                                    T extends SourceBufferList ? SourceBufferListEventMap :
                                                                                                                                                                                                                                                                                        T extends SourceBuffer ? SourceBufferEventMap :
                                                                                                                                                                                                                                                                                            T extends AbortSignal ? AbortSignalEventMap :
                                                                                                                                                                                                                                                                                                T extends OffscreenCanvas ? OffscreenCanvasEventMap :
                                                                                                                                                                                                                                                                                                    T extends Element ? ElementEventMap :
                                                                                                                                                                                                                                                                                                        T extends GlobalEventHandlers ? GlobalEventHandlersEventMap :
                                                                                                                                                                                                                                                                                                            T extends WindowEventHandlers ? WindowEventHandlersEventMap :
                                                                                                                                                                                                                                                                                                                T extends AbstractWorker ? AbstractWorkerEventMap :
                                                                                                                                                                                                                                                                                                                    never; // fallback