/**
 * Shorthand for `unknown`
 *
 * @opti
 * @since 1.0.0
 */
type _ = unknown;

// oxlint-disable-next-line @typescript-eslint/no-explicit-any jsdoc-js/require-jsdoc
type placeholder<T = _, U = _, V = _, W = _, X = _, Y = _, Z = _> = any;

/**
 * Detects if the type T is any (not a subtype or supertype)
 *
 * @opti
 * @since 1.0.0
 */
type IsAny<T> = 0 extends 1 & T ? true : false;

/**
 * Represents a key in a key-value object
 *
 * @opti
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Key = keyof any;

/**
 * Type representation of the `globalThis` variable
 *
 * @opti
 * @since 1.0.0
 */
type GlobalThis = typeof globalThis;

/**
 * Represents any possible integer (union of bigint and number)
 *
 * @opti
 * @since 1.0.0
 */
type int = number | bigint;

/**
 * Shortcut for `Record<string, T>`
 *
 * @opti
 * @since 1.0.0
 */
type StringRecord<T> = Record<string, T>;

/**
 * Construct a type with a set of properties K of type T, all of which are optional
 *
 * @opti
 * @since 1.0.0
 */
type PartialRecord<K extends Key, T> = Partial<Record<K, T>>;

/**
 * Filters an object `U` by type `T`
 *
 * @opti
 * @since 1.0.0
 */
type Only<T, U> = { [K in keyof T as T[K] extends U ? K : never]: T[K] };

/**
 * Makes a raw type defined (not undefined). Does not make object values not undefined
 *
 * @opti
 * @since 1.0.0
 */
type Defined<T> = Exclude<T, undefined>;

/**
 * Objects that have a `size` or `length` property
 *
 * @opti
 * @since 1.0.0
 */
type Sized = { size: number } | { length: number };

/**
 * Unboxes Object types to primitives
 *
 * @opti
 * @since 1.0.0
 */
type Unboxed<T> = T extends StringConstructor
    ? string
    : T extends NumberConstructor
      ? number
      : T extends BooleanConstructor
        ? boolean
        : T extends SymbolConstructor
          ? symbol
          : T extends readonly [infer First, ...infer Rest]
            ? readonly [Unboxed<First>, ...Unboxed<Rest>]
            : T extends new (...args: unknown[]) => infer R
              ? Unboxed<R>
              : T;

/**
 * Used for widening type literals to their respective parent types (shallow)
 *
 * @opti
 * @since 1.0.0
 * @example
 *     type WidenedString = Widen<"myStringLiteral">; // WidenedString is of type string, not of type 'myStringLiteral'
 *
 */
type Widen<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T extends symbol ? symbol : T;

/**
 * A union of the primitive js types, in string form
 *
 * @opti
 * @since 1.0.0
 */
type Primitive = "undefined" | "object" | "boolean" | "number" | "string" | "function" | "symbol" | "bigint";

/**
 * Parses a string to one of the primitive js types, or never if the string does not correspond to a
 * primitive type
 *
 * @opti
 * @since 1.0.0
 */
type TypeOf<T extends string> = T extends "string"
    ? string
    : T extends "number"
      ? number
      : T extends "bigint"
        ? bigint
        : T extends "boolean"
          ? boolean
          : T extends "symbol"
            ? symbol
            : T extends "undefined"
              ? undefined
              : T extends "function"
                ? Func
                : T extends "object"
                  ? object | null
                  : never;

/**
 * Computes the empty version of `T`
 *
 * @opti
 * @since 1.0.0
 */
type Empty<T> = T extends string
    ? T & ""
    : T extends number
      ? T & 0
      : T extends boolean
        ? T & false
        : T extends null | undefined
          ? T
          : T extends readonly unknown[]
            ? T & { length: 0 }
            : T extends Map<infer K, unknown>
              ? T & Map<K, never>
              : T extends Set<unknown>
                ? T & Set<never>
                : T extends Record<Key, unknown>
                  ? T & Record<never, never>
                  : T;

/* Events */

/**
 * Represents a function for an event listener
 *
 * @opti
 * @since 1.0.0
 */
type EventFunc<T, K extends keyof EventMapOf<T> = keyof EventMapOf<T>> = (this: T, e: EventMapOf<T>[K]) => void;

// oxfmt-ignore
/**
 * Gets the event map for the specified object
 *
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
    T extends OfflineAudioContext ? OfflineAudioContextEventMap :
    T extends BaseAudioContext ? BaseAudioContextEventMap :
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

/* Namespaces and namespace companion types */

/**
 * The `El` namespace provides multiple different types related to elements
 *
 * @opti
 * @since 1.0.0
 */
namespace El {
    /**
     * Represents a HTML tag in string form
     *
     * @opti
     * @since 1.0.0
     */
    type HTML = keyof HTMLElementTagNameMap;

    /**
     * Represents a HTML tag that cannot contain children in string format
     *
     * @opti
     * @since 1.0.0
     */
    type VoidHTML = "area" | "base" | "br" | "col" | "embed" | "hr" | "img" | "input" | "link" | "meta" | "source" | "track" | "wbr";

    /**
     * Represents a SVG tag in string form
     *
     * @opti
     * @since 1.0.0
     */
    type SVG = keyof SVGElementTagNameMap;

    /**
     * Represents a MathML tag in string form
     *
     * @opti
     * @since 1.0.0
     */
    type MathML = keyof MathMLElementTagNameMap;

    /**
     * Gets the type of a `HTMLElement` from a string
     *
     * @opti
     * @since 1.0.0
     */
    type HTMLEl<T extends string> = T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : HTMLElement;

    /**
     * Gets the type of a `SVGElement` from a string
     *
     * @opti
     * @since 1.0.0
     */
    type SVGEl<T extends string> = T extends keyof SVGElementTagNameMap ? SVGElementTagNameMap[T] : SVGElement;

    /**
     * Gets the type of a `MathMLElement` from a string
     *
     * @opti
     * @since 1.0.0
     */
    type MathMLEl<T extends string> = T extends keyof MathMLElementTagNameMap ? MathMLElementTagNameMap[T] : MathMLElement;

    /**
     * Extract tag name from element type for HTMLElement
     *
     * @opti
     * @since 1.0.0
     */
    type HTMLTag<T extends HTMLElement> = [HTMLElement] extends [T]
        ? keyof HTMLElementTagNameMap
        : {
              [K in keyof HTMLElementTagNameMap | keyof HTMLElementDeprecatedTagNameMap]: K extends keyof HTMLElementTagNameMap
                  ? [T] extends [HTMLElementTagNameMap[K]]
                      ? HTMLElementTagNameMap[K] extends T
                          ? K
                          : never
                      : never
                  : K extends keyof HTMLElementDeprecatedTagNameMap
                    ? [T] extends [HTMLElementDeprecatedTagNameMap[K]]
                        ? HTMLElementDeprecatedTagNameMap[K] extends T
                            ? K
                            : never
                        : never
                    : never;
          }[keyof HTMLElementTagNameMap | keyof HTMLElementDeprecatedTagNameMap];

    /**
     * Extracts deprecated HTML tags from a HTMLElement type
     * 
     * @opti
     * @since 1.0.0
     */
    type HTMLTagDeprecated<T extends HTMLElement> = Extract<HTMLTag<T>, keyof HTMLElementDeprecatedTagNameMap>;

    /**
     * Extracts non-deprecated HTML tags from a HTMLElement type
     * 
     * @opti
     * @since 1.0.0
     */
    type HTMLTagFine<T extends HTMLElement> = Extract<HTMLTag<T>, keyof HTMLElementTagNameMap>;

    /**
     * Extract tag name from element type for SGVElement
     *
     * @opti
     * @since 1.0.0
     */
    type SVGTag<T extends SVGElement> = T extends SVGElement
        ? SVGElement extends T
            ? keyof SVGElementTagNameMap
            : {
                  [K in keyof SVGElementTagNameMap]: SVGElementTagNameMap[K] extends T ? (T extends SVGElementTagNameMap[K] ? K : never) : never;
              }[keyof SVGElementTagNameMap]
        : never;

    /**
     * Extract tag name from element type for MathMLElement
     *
     * @opti
     * @since 1.0.0
     */
    type MathMLTag<T extends MathMLElement> = T extends MathMLElement
        ? MathMLElement extends T
            ? keyof MathMLElementTagNameMap
            : {
                  [K in keyof MathMLElementTagNameMap]: MathMLElementTagNameMap[K] extends T ? (T extends MathMLElementTagNameMap[K] ? K : never) : never;
              }[keyof MathMLElementTagNameMap]
        : never;
}

/**
 * The `Func<T, A, R>` type represents a JavaScript function
 *
 * @opti
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Func<T = any, A extends _[] = any[], R = any> = (this: T, ...args: A) => R;

/**
 * The type-only `Func` namespace holds Function-related utility types, such as `Func.Args`,
 * `Func.Ret`, and `Func.This`
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Func {
    /**
     * Asynchronous function that returns a `Promise<T>` or `PromiseLike<T>`
     *
     * @opti
     * @since 1.0.0
     */
    type Async<T = _, A extends _[] = _[], R = _> = Func<T, A, Promise<R> | PromiseLike<R>>;

    // Base Utilities

    /**
     * Gets a function's argument list types
     *
     * @opti
     * @since 1.0.0
     */
    type Args<T extends Func> = Parameters<T>;

    /**
     * Gets a function's return type
     *
     * @opti
     * @since 1.0.0
     */
    type Ret<T extends Func> = ReturnType<T>;

    /**
     * Gets a function's `this` argument type
     *
     * @opti
     * @since 1.0.0
     */
    type This<T extends Func> = ThisParameterType<T>;

    // Pre-made functions

    /**
     * A function that takes an argument and returns a `boolean`
     *
     * @opti
     * @since 1.0.0
     */
    type Predicate<T> = Func<_, [T], boolean>;

    /**
     * A function that takes an argument and returns nothing (`void`)
     *
     * @opti
     * @since 1.0.0
     */
    type Consumer<T> = Func<_, [T], void>;

    /**
     * A function that takes no arguments and produces a value
     *
     * @opti
     * @since 1.0.0
     */
    type Supplier<T> = Func<_, [], T>;

    /**
     * A function that takes a single argument and returns a value of the same type
     *
     * @opti
     * @since 1.0.0
     */
    type UnaryOperator<T> = Func<_, [T], T>;

    /**
     * A function that takes two arguments of the same type and returns a single value
     *
     * @opti
     * @since 1.0.0
     */
    type BinaryOperator<T> = Func<_, [T, T], T>;

    // Async Versions of pre-made functions

    /**
     * An async function that takes an argument and returns nothing (`void`)
     *
     * @opti
     * @since 1.0.0
     */
    type AsyncConsumer<T> = Func.Async<_, [T], void>;

    /**
     * An async function that takes no arguments and produces a value
     *
     * @opti
     * @since 1.0.0
     */
    type AsyncSupplier<T> = Func.Async<_, [], T>;

    /**
     * An async function that takes an argument and returns a `boolean`
     *
     * @opti
     * @since 1.0.0
     */
    type AsyncPredicate<T> = Func.Async<_, [T], boolean>;

    /**
     * An async function that takes a single argument and returns a value of the same type
     *
     * @opti
     * @since 1.0.0
     */
    type AsyncUnaryOperator<T> = Func.Async<_, [T], T>;

    /**
     * An async function that takes two arguments of the same type and returns a single value
     *
     * @opti
     * @since 1.0.0
     */
    type AsyncBinaryOperator<T> = Func.Async<_, [T, T], T>;
}

/**
 * The `Class<I, A, Abs>` type represents a JavaScript object that has a constructor
 *
 * @opti
 * @since 1.0.0
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Class<I = any, A extends _[] = any[], Abs extends boolean = false> = Abs extends true ? abstract new (...args: A) => I : new (...args: A) => I;

/**
 * The type-only `Class` namespace holds class-related utilities such as `Class.Constructor`,
 * `Class.Constructable`, `Class.InstanceMethods` and `Class.StaticFields`
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Class {
    /**
     * Gets the instance type of a class
     *
     * @opti
     * @since 1.0.0
     */
    type Instance<T extends Class> = T extends Class<infer I, _[], boolean> ? I : never;

    /**
     * Represents a class that has a prototype
     *
     * @opti
     * @since 1.0.0
     */
    type Prototype = Class & { prototype: _ };

    /**
     * Represents a class constructor
     *
     * @opti
     * @since 1.0.0
     */
    type Constructor<T extends Class = Class> = T extends Class<infer I, infer A, boolean> ? (this: void, ...args: A) => I : never;

    // Instance helpers

    /**
     * Collects all the instance methods of a class
     *
     * @opti
     * @since 1.0.0
     */
    type InstanceMethods<T extends Class> =
        T extends Class<infer I, _[], boolean>
            ? {
                  [K in keyof I]: I[K] extends Func ? K : never;
              }[keyof I]
            : never;

    /**
     * Collects all the instance fields of a class
     *
     * @opti
     * @since 1.0.0
     */
    type InstanceFields<T extends Class> =
        T extends Class<infer I, _[], boolean>
            ? {
                  [K in keyof I]: I[K] extends Func ? never : K;
              }[keyof I] &
                  (string | symbol)
            : never;

    /**
     * Collects all the instance properties of a class
     *
     * @opti
     * @since 1.0.0
     */
    type InstanceProps<T extends Class> = T extends Class<infer I, _[], boolean> ? keyof I : never;

    // Static helpers

    /**
     * Collects all the static methods of a class
     *
     * @opti
     * @since 1.0.0
     */
    type StaticMethods<T extends Class> = {
        [K in keyof T]: T[K] extends Func ? K : never;
    }[keyof T];

    /**
     * Collects all the static fields of a class
     *
     * @opti
     * @since 1.0.0
     */
    type StaticFields<T extends Class> = Exclude<{ [K in keyof T]: T[K] extends Func ? never : K }[keyof T], 'prototype'>;

    /**
     * Collects all the static properties of a class
     *
     * @opti
     * @since 1.0.0
     */
    type StaticProps<T extends Class> = keyof T;
}

/**
 * The type-only `Bool` namespace holds Boolean-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Bool {
    /**
     * All of the false values in typescript, as types
     * @opti
     * @since 1.0.0
     */
    type FalseTypes = false | "" | 0 | 0n | null | undefined;

    /**
     * Extracts all the falsy values from `T`
     *
     * Broad types such as `string` and `number` are not narrowed
     *
     * @opti
     * @since 1.0.0
     */
    type Falsy<T> = T extends FalseTypes ? T : never;

    /**
     * Extracts all the truthy values from `T`
     *
     * Broad types such as `string` and `number` are not narrowed
     *
     * @opti
     * @since 1.0.0
     */
    type Truthy<T = string | number | boolean | object | symbol> = T extends FalseTypes ? never : T;
}

/**
 * Constructs a tuple containing `L` elements of type `T`.
 *
 * Falls back to `T[]` when `L` exceeds the recursion limit of 40.
 *
 * @opti
 * @since 1.0.0
 */
type Tuple<T, L extends number, R extends unknown[] = []> = R["length"] extends L
    ? R
    : R["length"] extends 40 // Limited because TS cannot handle high type instantiation
      ? T[]
      : Tuple<T, L, [T, ...R]>;

/**
 * The type-only `Num` namespace holds Number-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Num {
    /**
     * Increments a number specified by 1. Use only for number type literals, as the `number` type
     * cannot be incremented meaningfully
     *
     * @opti
     * @since 1.0.0
     */
    type Increment<N extends number> = [...Tuple<unknown, N>, unknown]["length"];

    /**
     * Increments a number specified by 1. Use only for number type literals, as the `number` type
     * cannot be incremented meaningfully
     *
     * @opti
     * @since 1.0.0
     */
    type Decrement<N extends number> = Tuple<unknown, N> extends [infer _, ...infer Rest] ? Rest["length"] : never;
}

/**
 * The type-only `Str` namespace holds String-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Str {
    /**
     * Supported case conventions for the `String.toCase` function
     *
     * @opti
     * @since 1.0.0
     */
    type Case = "camel" | "kebab" | "pascal" | "snake" | "train" | "dot";
}

/**
 * The `Arr` type represents an array with at least one value or null
 *
 * @opti
 * @since 1.0.0
 */
type Arr<T> = [T, ...T[]] | null;

/**
 * The type-only `Arr` namespace holds Array-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Arr {
    /**
     * Flattens array types like `T[][]` and others
     *
     * @opti
     * @since 1.0.0
     */
    type Flatten<T extends readonly unknown[]> = T extends readonly (infer U extends readonly unknown[])[] ? Arr.Flatten<U> : T;

    /**
     * Represents an array that has at least 1 value
     *
     * @opti
     * @since 1.0.0
     */
    type Present<T = unknown> = [T, ...T[]];

    /**
     * Represents an array with at least `U` values
     *
     * @opti
     * @since 1.0.0
     */
    type Min<T, U extends number, A extends T[] = []> = A["length"] extends U ? [...A, ...T[]] : Min<T, U, [...A, T]>;

    /**
     * The sort mode for arrays
     *
     * @opti
     * @since 1.0.0
     */
    type SortMode<T> = T extends string
        ? "alpha" | "alpha-reverse"
        : T extends number
          ? "increasing" | "decreasing"
          : T extends Date
            ? "earlier" | "later"
            : never;

    /**
     * Converts an array to null or a non-empty array at type level
     *
     * @opti
     * @since 1.0.0
     */
    type Safe<T extends readonly unknown[]> = T extends readonly []
        ? null
        : T extends readonly [unknown, ...unknown[]]
          ? Arr.Present<T[number]>
          : Arr<T[number]>;
}

/**
 * The type-only `Obj` namespace holds Object-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace Obj {
    /**
     * Gets all the methods in object `T`
     * @opti
     * @since 1.0.0
     */
    type Methods<T> = {
        [K in keyof T]: T[K] extends (...args: _[]) => unknown ? K : never
    }[keyof T];

    /**
     * Gets all the properties in the object `T`
     *
     * @opti
     * @since 1.0.0
     */
    type Properties<T> = Exclude<keyof T, Methods<T>>;

    /**
     * Gets all the getters in the object `T`
     *
     * @opti
     * @since 1.0.0
     */
    type Getters<T> = Exclude<Properties<T>, Writable<T>>;

    /**
     * Gets all the setters in the object `T`
     *
     * @opti
     * @since 1.0.0
     */
    type Setters<T> = Extract<Properties<T>, Writable<T>>;

    /**
     * Gets all the writable properties in the object `T`\
     *
     * @opti
     * @since 1.0.0
     */
    type Writable<T> = {
        [K in keyof T]-?:
            T[K] extends Func
                ? never
                : (<U>() => U extends { -readonly [P in K]: T[K] } ? 1 : 2) extends
                  (<U>() => U extends Pick<T, K> ? 1 : 2)
                    ? K
                    : never;
    }[keyof T];

    /**
     * Gets all the accessors in the object `T`
     *
     * @opti
     * @since 1.0.0
     */
    type Accessor<T> = Getters<T> | Setters<T>;

    /**
     * Makes all values in the object `T` nullable
     * 
     * @opti
     * @since 1.0.0
     */
    type NullableValues<T extends object> = { [K in keyof T]: T[K] | null };
}

/**
 * The Type-Only `CSS` namespace holds CSS-related utility types
 *
 * @opti
 * @since 1.0.0
 */
declare namespace CSS {
    /**
     * Represents a CSS object where all the keys are optional CSS properties, written in camelCase
     *
     * @opti
     * @since 1.0.0
     */
    type Object = Partial<Record<CSS.PropertyName, string | number>>;

    /**
     * Represents a CSS property name, in camelCase
     *
     * @opti
     * @since 1.0.0
     */
    type PropertyName = Exclude<keyof CSSStyleProperties, number | symbol>;

    /**
     * Represents the raw `CSSStyleDeclaration` type
     *
     * @opti
     * @since 1.0.0
     */
    type StyleDeclaration = CSSStyleDeclaration;
}
