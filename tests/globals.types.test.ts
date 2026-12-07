describe("_", () => {
    it("should be equivalent to unknown", () => {
        expectTypeOf<_>().toBeUnknown();
    });
});

describe("placeholder<...>", () => {
    it("should be equivalent to any, even with type params", () => {
        expectTypeOf<placeholder>().toBeAny();
        expectTypeOf<placeholder<number>>().toBeAny();
        expectTypeOf<placeholder<number, string>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean, unknown[]>>().toBeAny();
    });
});

// oxlint-disable typescript/no-redundant-type-constituents
describe("IsAny<T>", () => {
    it("should be able to identify a type that is any", () => {
        expectTypeOf<IsAny<any>>().toEqualTypeOf<true>();
    });

    it("should return false for any other type", () => {
        expectTypeOf<IsAny<string>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<number>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<boolean>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<unknown>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<never>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<null>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<undefined>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<object>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<{}>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<[]>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<() => void>>().toEqualTypeOf<false>();
    });

    it("should return true for unions of any", () => {
        expectTypeOf<IsAny<unknown | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<string | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<object | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<unknown[] | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<[] | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<bigint | any>>().toEqualTypeOf<true>();
    });

    it("should return true for type aliases that are any", () => {
        type T1 = any;
        type T2 = any;
        type T3 = any;
    
        expectTypeOf<IsAny<T1>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<T2>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<T3>>().toEqualTypeOf<true>();
    });
});
// oxlint-enable typescript/no-redundant-type-constituents

describe("Key", () => {
    it("should just be the keyof any", () => {
        expectTypeOf<Key>().toEqualTypeOf<keyof any>();
    });
});

describe("GlobalThis", () => {
    it("should be the type alias for globalThis", () => {
        expectTypeOf<GlobalThis>().toEqualTypeOf<typeof globalThis>();
    });
});

describe("int", () => {
    it("should be able to be an int, bigint, or union", () => {
        expectTypeOf<int>().toEqualTypeOf<int | bigint>();
        expectTypeOf<number | bigint>().toEqualTypeOf<int>();
    });
});

describe("StringRecord<V>", () => {
    it("should be a record where all the keys are strings", () => {
        expectTypeOf<StringRecord<string>>().toEqualTypeOf<Record<string, string>>();
        expectTypeOf<StringRecord<number>>().toEqualTypeOf<Record<string, number>>();
        expectTypeOf<StringRecord<boolean>>().toEqualTypeOf<Record<string, boolean>>();
    });
});

describe("PartialRecord<K, T>", () => {
    type K = "name" | "age" | "active";
    type T = string | number | boolean;

    it("should allow all keys to be optional", () => {
        expectTypeOf<PartialRecord<K, T>>().toEqualTypeOf<{
            name?: T;
            age?: T;
            active?: T;
        }>();
    });

    it("should restrict keys to K", () => {
        expectTypeOf<PartialRecord<K, T>>().toEqualTypeOf<Partial<Record<K, T>>>();
    });

    it("should preserve the value type T", () => {
        expectTypeOf<PartialRecord<K, T>["name"]>()
            .toEqualTypeOf<T | undefined>();
    });

    it("should preserve the value type T", () => {
        expectTypeOf<PartialRecord<K, T>["name"]>()
            .toEqualTypeOf<T | undefined>();
    });
});

describe("Only<T, U>", () => {
    type User = {
        id: number;
        name: string;
        active: boolean;
        age: number;
        nickname: string | null;
    };

    it("should retain properties matching U", () => {
        expectTypeOf<Only<User, number>>()
            .toEqualTypeOf<Pick<User, "id" | "age">>();
    });

    it("should exclude properties not matching U", () => {
        expectTypeOf<Only<User, string>>()
            .toEqualTypeOf<Pick<User, "name">>();
    });

    it("should exclude properties whose types are unions", () => {
        expectTypeOf<Only<User, string>>()
            .not.toHaveProperty("nickname");
    });

    it("should return an empty object when no properties match", () => {
        // oxlint-disable-next-line typescript/no-generated-empty-object-type
        expectTypeOf<Only<User, Date>>()
            .toEqualTypeOf<{}>();
    });

    it("should preserve the original property modifiers", () => {
        type Data = {
            readonly id: number;
            name?: string;
        };
        expectTypeOf<Only<Data, number>>().toEqualTypeOf<Pick<Data, "id">>();
    });
});

describe("Defined<T>", () => {
    it("should exclude undefined from T", () => {
        expectTypeOf<Defined<string | undefined>>().toEqualTypeOf<string>();
        expectTypeOf<Defined<number | null | undefined>>().toEqualTypeOf<number | null>();
        expectTypeOf<Defined<undefined>>().toEqualTypeOf<never>();
    });

    it("should preserve object types without modifying their properties", () => {
        type T = {
            name: string | undefined;
            age?: number;
        };

        expectTypeOf<Defined<T>>().toEqualTypeOf<T>();
    });
});

describe("Sized", () => {
    it("should accept objects with a size property", () => {
        assertType<Sized>(new Map());
        assertType<Sized>(new Set());
    });

    it("should accept objects with a length property", () => {
        assertType<Sized>([]);
        assertType<Sized>("");
        assertType<Sized>(new Uint8Array());
    });

    it("should accept DOM collections", () => {
        assertType<Sized>(document.querySelectorAll("*"));
        assertType<Sized>(document.getElementsByTagName("*"));
    });
});

describe("Unboxed<T>", () => {
    it("should unbox primitive constructors", () => {
        expectTypeOf<Unboxed<StringConstructor>>().toEqualTypeOf<string>();
        expectTypeOf<Unboxed<NumberConstructor>>().toEqualTypeOf<number>();
        expectTypeOf<Unboxed<BooleanConstructor>>().toEqualTypeOf<boolean>();
        expectTypeOf<Unboxed<SymbolConstructor>>().toEqualTypeOf<symbol>();
    });

    it("should unbox custom constructors", () => {
        class Example {
            value = 10;
        }

        expectTypeOf<Unboxed<typeof Example>>().toEqualTypeOf<Example>();
    });

    it("should recursively unbox tuples", () => {
        type Result = Unboxed<[StringConstructor, NumberConstructor, BooleanConstructor]>;

        expectTypeOf<Result[0]>().toEqualTypeOf<string>();
        expectTypeOf<Result[1]>().toEqualTypeOf<number>();
        expectTypeOf<Result[2]>().toEqualTypeOf<boolean>();
        expectTypeOf<Result["length"]>().toEqualTypeOf<3>();
    });

    it("should recursively unbox nested tuples", () => {
        type Result = Unboxed<[StringConstructor, [NumberConstructor, BooleanConstructor]]>;

        expectTypeOf<Result[0]>().toEqualTypeOf<string>();
        expectTypeOf<Result[1][0]>().toEqualTypeOf<number>();
        expectTypeOf<Result[1][1]>().toEqualTypeOf<boolean>();
        expectTypeOf<Result["length"]>().toEqualTypeOf<2>();
        expectTypeOf<Result[1]['length']>().toEqualTypeOf<2>();
    });

    it("should preserve readonly tuples", () => {
        type Input = readonly [StringConstructor, NumberConstructor];
        type Expected = readonly [string, number];
    
        expectTypeOf<Unboxed<Input>>().toEqualTypeOf<Expected>();
    });

    it("should preserve types that do not require unboxing", () => {
        expectTypeOf<Unboxed<string>>().toEqualTypeOf<string>();
        expectTypeOf<Unboxed<number>>().toEqualTypeOf<number>();
        expectTypeOf<Unboxed<boolean>>().toEqualTypeOf<boolean>();
    });
});

declare const sym: unique symbol;
describe("Widen<T>", () => {
    it("should widen string literals", () => {
        expectTypeOf<Widen<"hello">>().toEqualTypeOf<string>();
    });

    it("should widen number literals", () => {
        expectTypeOf<Widen<42>>().toEqualTypeOf<number>();
    });

    it("should widen boolean literals", () => {
        expectTypeOf<Widen<true>>().toEqualTypeOf<boolean>();
    });

    it("should widen symbol literals", () => {
        expectTypeOf<Widen<typeof sym>>().toEqualTypeOf<symbol>();
    });

    it("should preserve non-primitive types", () => {
        expectTypeOf<Widen<null>>().toEqualTypeOf<null>();
        expectTypeOf<Widen<undefined>>().toEqualTypeOf<undefined>();
        expectTypeOf<Widen<never>>().toEqualTypeOf<never>();
        expectTypeOf<Widen<object>>().toEqualTypeOf<object>();
    });
});

describe("Primitive", () => {
    it("should be assignable to the comparison in the value-level typeof", () => {
        const compare = (value: unknown, primitive: Primitive) =>
            typeof value === primitive;
    
        expect(compare("hello", "string")).toBe(true);
    });
});

describe("TypeOf<T>", () => {
    it("should parse primitive typeof strings", () => {
        expectTypeOf<TypeOf<"string">>().toEqualTypeOf<string>();
        expectTypeOf<TypeOf<"number">>().toEqualTypeOf<number>();
        expectTypeOf<TypeOf<"bigint">>().toEqualTypeOf<bigint>();
        expectTypeOf<TypeOf<"boolean">>().toEqualTypeOf<boolean>();
        expectTypeOf<TypeOf<"symbol">>().toEqualTypeOf<symbol>();
        expectTypeOf<TypeOf<"undefined">>().toEqualTypeOf<undefined>();
        expectTypeOf<TypeOf<"function">>().toEqualTypeOf<Func>();
        expectTypeOf<TypeOf<"object">>().toEqualTypeOf<object | null>();
    });

    it("should return never for invalid strings", () => {
        expectTypeOf<TypeOf<"invalid">>().toBeNever();
        expectTypeOf<TypeOf<"">>().toBeNever();
    });

    it("should distribute over unions", () => {
        expectTypeOf<TypeOf<"string" | "number">>()
            .toEqualTypeOf<string | number>();
    });
});

describe("Empty<T>", () => {
    it("should produce empty strings", () => {
        expectTypeOf<Empty<string>>().toEqualTypeOf<"">();
        expectTypeOf<Empty<"hello">>().toEqualTypeOf<never>();
    });

    it("should produce zero", () => {
        expectTypeOf<Empty<number>>().toEqualTypeOf<0>();
        expectTypeOf<Empty<42>>().toEqualTypeOf<never>();
    });

    it("should produce false", () => {
        expectTypeOf<Empty<boolean>>().toEqualTypeOf<false>();
        expectTypeOf<Empty<true>>().toEqualTypeOf<never>();
    });

    it("should preserve null and undefined", () => {
        expectTypeOf<Empty<null>>().toEqualTypeOf<null>();
        expectTypeOf<Empty<undefined>>().toEqualTypeOf<undefined>();
    });

    it("should produce empty arrays", () => {
        expectTypeOf<Empty<string[]>>().toEqualTypeOf<string[] & { length: 0 }>();
        expectTypeOf<Empty<readonly number[]>>()
            .toEqualTypeOf<readonly number[] & { length: 0 }>();
    });

    it("should produce empty maps", () => {
        expectTypeOf<Empty<Map<string, number>>>()
            .toEqualTypeOf<Map<string, number> & Map<string, never>>();
    });

    it("should produce empty sets", () => {
        expectTypeOf<Empty<Set<string>>>()
            .toEqualTypeOf<Set<string> & Set<never>>();
    });

    it("should produce empty records", () => {
        type Input = { name: string, age: number };

        expectTypeOf<Empty<Input>>()
            .toEqualTypeOf<Input & Record<never, never>>();
    });
});

describe("EventMapOf", () => {
    it("should resolve HTMLVideoElement events", () => {
        expectTypeOf<EventMapOf<HTMLVideoElement>>()
            .toEqualTypeOf<HTMLVideoElementEventMap>();
    });

    it("should resolve HTMLMediaElement events", () => {
        expectTypeOf<EventMapOf<HTMLMediaElement>>()
            .toEqualTypeOf<HTMLMediaElementEventMap>();
    });

    it("should resolve HTMLBodyElement events", () => {
        expectTypeOf<EventMapOf<HTMLBodyElement>>()
            .toEqualTypeOf<HTMLBodyElementEventMap>();
    });

    it("should resolve HTMLFrameSetElement events", () => {
        expectTypeOf<EventMapOf<HTMLFrameSetElement>>()
            .toEqualTypeOf<HTMLFrameSetElementEventMap>();
    });

    it("should resolve HTMLElement events", () => {
        expectTypeOf<EventMapOf<HTMLDivElement>>()
            .toEqualTypeOf<HTMLElementEventMap>();
    });

    it("should resolve SVGSVGElement events", () => {
        expectTypeOf<EventMapOf<SVGSVGElement>>()
            .toEqualTypeOf<SVGSVGElementEventMap>();
    });

    it("should resolve SVGElement events", () => {
        expectTypeOf<EventMapOf<SVGPathElement>>()
            .toEqualTypeOf<SVGElementEventMap>();
    });

    it("should resolve ShadowRoot events", () => {
        expectTypeOf<EventMapOf<ShadowRoot>>()
            .toEqualTypeOf<ShadowRootEventMap>();
    });

    it("should resolve Document events", () => {
        expectTypeOf<EventMapOf<Document>>()
            .toEqualTypeOf<DocumentEventMap>();
    });

    it("should resolve Window events", () => {
        expectTypeOf<EventMapOf<Window & GlobalThis>>()
            .toEqualTypeOf<WindowEventMap>();
    });

    it("should resolve Worker events", () => {
        expectTypeOf<EventMapOf<Worker>>()
            .toEqualTypeOf<WorkerEventMap>();
    });

    it("should resolve ServiceWorker events", () => {
        expectTypeOf<EventMapOf<ServiceWorker>>()
            .toEqualTypeOf<ServiceWorkerEventMap>();
    });

    it("should resolve ServiceWorkerRegistration events", () => {
        expectTypeOf<EventMapOf<ServiceWorkerRegistration>>()
            .toEqualTypeOf<ServiceWorkerRegistrationEventMap>();
    });

    it("should resolve ServiceWorkerContainer events", () => {
        expectTypeOf<EventMapOf<ServiceWorkerContainer>>()
            .toEqualTypeOf<ServiceWorkerContainerEventMap>();
    });

    it("should resolve RTCPeerConnection events", () => {
        expectTypeOf<EventMapOf<RTCPeerConnection>>()
            .toEqualTypeOf<RTCPeerConnectionEventMap>();
    });

    it("should resolve RTCDataChannel events", () => {
        expectTypeOf<EventMapOf<RTCDataChannel>>()
            .toEqualTypeOf<RTCDataChannelEventMap>();
    });

    it("should resolve RTCDTMFSender events", () => {
        expectTypeOf<EventMapOf<RTCDTMFSender>>()
            .toEqualTypeOf<RTCDTMFSenderEventMap>();
    });

    it("should resolve RTCDtlsTransport events", () => {
        expectTypeOf<EventMapOf<RTCDtlsTransport>>()
            .toEqualTypeOf<RTCDtlsTransportEventMap>();
    });

    it("should resolve RTCIceTransport events", () => {
        expectTypeOf<EventMapOf<RTCIceTransport>>()
            .toEqualTypeOf<RTCIceTransportEventMap>();
    });

    it("should resolve RTCSctpTransport events", () => {
        expectTypeOf<EventMapOf<RTCSctpTransport>>()
            .toEqualTypeOf<RTCSctpTransportEventMap>();
    });

    it("should resolve AudioScheduledSourceNode events", () => {
        expectTypeOf<EventMapOf<AudioScheduledSourceNode>>()
            .toEqualTypeOf<AudioScheduledSourceNodeEventMap>();
    });

    it("should resolve AudioWorkletNode events", () => {
        expectTypeOf<EventMapOf<AudioWorkletNode>>()
            .toEqualTypeOf<AudioWorkletNodeEventMap>();
    });

    it("should resolve ScriptProcessorNode events", () => {
        expectTypeOf<EventMapOf<ScriptProcessorNode>>()
            .toEqualTypeOf<ScriptProcessorNodeEventMap>();
    });

    it("should resolve BaseAudioContext events", () => {
        expectTypeOf<EventMapOf<BaseAudioContext>>()
            .toEqualTypeOf<BaseAudioContextEventMap>();
    });

    it("should resolve OfflineAudioContext events", () => {
        expectTypeOf<EventMapOf<OfflineAudioContext>>()
            .toEqualTypeOf<OfflineAudioContextEventMap>();
    });

    it("should resolve AudioDecoder events", () => {
        expectTypeOf<EventMapOf<AudioDecoder>>()
            .toEqualTypeOf<AudioDecoderEventMap>();
    });

    it("should resolve AudioEncoder events", () => {
        expectTypeOf<EventMapOf<AudioEncoder>>()
            .toEqualTypeOf<AudioEncoderEventMap>();
    });

    it("should resolve VideoDecoder events", () => {
        expectTypeOf<EventMapOf<VideoDecoder>>()
            .toEqualTypeOf<VideoDecoderEventMap>();
    });

    it("should resolve VideoEncoder events", () => {
        expectTypeOf<EventMapOf<VideoEncoder>>()
            .toEqualTypeOf<VideoEncoderEventMap>();
    });

    it("should resolve FontFaceSet events", () => {
        expectTypeOf<EventMapOf<FontFaceSet>>()
            .toEqualTypeOf<FontFaceSetEventMap>();
    });

    it("should resolve PaymentRequest events", () => {
        expectTypeOf<EventMapOf<PaymentRequest>>()
            .toEqualTypeOf<PaymentRequestEventMap>();
    });

    it("should resolve PaymentResponse events", () => {
        expectTypeOf<EventMapOf<PaymentResponse>>()
            .toEqualTypeOf<PaymentResponseEventMap>();
    });

    it("should resolve MediaDevices events", () => {
        expectTypeOf<EventMapOf<MediaDevices>>()
            .toEqualTypeOf<MediaDevicesEventMap>();
    });

    it("should resolve MediaStream events", () => {
        expectTypeOf<EventMapOf<MediaStream>>()
            .toEqualTypeOf<MediaStreamEventMap>();
    });

    it("should resolve MediaStreamTrack events", () => {
        expectTypeOf<EventMapOf<MediaStreamTrack>>()
            .toEqualTypeOf<MediaStreamTrackEventMap>();
    });

    it("should resolve MediaRecorder events", () => {
        expectTypeOf<EventMapOf<MediaRecorder>>()
            .toEqualTypeOf<MediaRecorderEventMap>();
    });

    it("should resolve MediaSource events", () => {
        expectTypeOf<EventMapOf<MediaSource>>()
            .toEqualTypeOf<MediaSourceEventMap>();
    });

    it("should resolve MessagePort events", () => {
        expectTypeOf<EventMapOf<MessagePort>>()
            .toEqualTypeOf<MessagePortEventMap>();
    });

    it("should resolve MessageEventTarget events", () => {
        expectTypeOf<EventMapOf<MessageEventTarget<unknown>>>()
            .toEqualTypeOf<MessageEventTargetEventMap>();
    });

    it("should resolve BroadcastChannel events", () => {
        expectTypeOf<EventMapOf<BroadcastChannel>>()
            .toEqualTypeOf<BroadcastChannelEventMap>();
    });

    it("should resolve WebSocket events", () => {
        expectTypeOf<EventMapOf<WebSocket>>()
            .toEqualTypeOf<WebSocketEventMap>();
    });

    it("should resolve NavigationHistoryEntry events", () => {
        expectTypeOf<EventMapOf<NavigationHistoryEntry>>()
            .toEqualTypeOf<NavigationHistoryEntryEventMap>();
    });

    it("should resolve Notification events", () => {
        expectTypeOf<EventMapOf<Notification>>()
            .toEqualTypeOf<NotificationEventMap>();
    });

    it("should resolve Performance events", () => {
        expectTypeOf<EventMapOf<Performance>>()
            .toEqualTypeOf<PerformanceEventMap>();
    });

    it("should resolve VisualViewport events", () => {
        expectTypeOf<EventMapOf<VisualViewport>>()
            .toEqualTypeOf<VisualViewportEventMap>();
    });

    it("should resolve ScreenOrientation events", () => {
        expectTypeOf<EventMapOf<ScreenOrientation>>()
            .toEqualTypeOf<ScreenOrientationEventMap>();
    });

    it("should resolve RemotePlayback events", () => {
        expectTypeOf<EventMapOf<RemotePlayback>>()
            .toEqualTypeOf<RemotePlaybackEventMap>();
    });

    it("should resolve WakeLockSentinel events", () => {
        expectTypeOf<EventMapOf<WakeLockSentinel>>()
            .toEqualTypeOf<WakeLockSentinelEventMap>();
    });

    it("should resolve TextTrackCue events", () => {
        expectTypeOf<EventMapOf<TextTrackCue>>()
            .toEqualTypeOf<TextTrackCueEventMap>();
    });

    it("should resolve TextTrack events", () => {
        expectTypeOf<EventMapOf<TextTrack>>()
            .toEqualTypeOf<TextTrackEventMap>();
    });

    it("should resolve TextTrackList events", () => {
        expectTypeOf<EventMapOf<TextTrackList>>()
            .toEqualTypeOf<TextTrackListEventMap>();
    });

    it("should resolve SpeechSynthesisUtterance events", () => {
        expectTypeOf<EventMapOf<SpeechSynthesisUtterance>>()
            .toEqualTypeOf<SpeechSynthesisUtteranceEventMap>();
    });

    it("should resolve SpeechSynthesis events", () => {
        expectTypeOf<EventMapOf<SpeechSynthesis>>()
            .toEqualTypeOf<SpeechSynthesisEventMap>();
    });

    it("should resolve MathMLElement events", () => {
        expectTypeOf<EventMapOf<MathMLElement>>()
            .toEqualTypeOf<MathMLElementEventMap>();
    });

    it("should resolve IDBOpenDBRequest events", () => {
        expectTypeOf<EventMapOf<IDBOpenDBRequest>>()
            .toEqualTypeOf<IDBOpenDBRequestEventMap>();
    });

    it("should resolve IDBDatabase events", () => {
        expectTypeOf<EventMapOf<IDBDatabase>>()
            .toEqualTypeOf<IDBDatabaseEventMap>();
    });

    it("should resolve IDBTransaction events", () => {
        expectTypeOf<EventMapOf<IDBTransaction>>()
            .toEqualTypeOf<IDBTransactionEventMap>();
    });

    it("should resolve IDBRequest events", () => {
        expectTypeOf<EventMapOf<IDBRequest>>()
            .toEqualTypeOf<IDBRequestEventMap>();
    });

    it("should resolve XMLHttpRequest events", () => {
        expectTypeOf<EventMapOf<XMLHttpRequest>>()
            .toEqualTypeOf<XMLHttpRequestEventMap>();
    });

    it("should resolve XMLHttpRequestEventTarget events", () => {
        expectTypeOf<EventMapOf<XMLHttpRequestEventTarget>>()
            .toEqualTypeOf<XMLHttpRequestEventTargetEventMap>();
    });

    it("should resolve FileReader events", () => {
        expectTypeOf<EventMapOf<FileReader>>()
            .toEqualTypeOf<FileReaderEventMap>();
    });

    it("should resolve MediaQueryList events", () => {
        expectTypeOf<EventMapOf<MediaQueryList>>()
            .toEqualTypeOf<MediaQueryListEventMap>();
    });

    it("should resolve EventSource events", () => {
        expectTypeOf<EventMapOf<EventSource>>()
            .toEqualTypeOf<EventSourceEventMap>();
    });

    it("should resolve PermissionStatus events", () => {
        expectTypeOf<EventMapOf<PermissionStatus>>()
            .toEqualTypeOf<PermissionStatusEventMap>();
    });

    it("should resolve Animation events", () => {
        expectTypeOf<EventMapOf<Animation>>()
            .toEqualTypeOf<AnimationEventMap>();
    });

    it("should resolve MIDIAccess events", () => {
        expectTypeOf<EventMapOf<MIDIAccess>>()
            .toEqualTypeOf<MIDIAccessEventMap>();
    });

    it("should resolve MIDIInput events", () => {
        expectTypeOf<EventMapOf<MIDIInput>>()
            .toEqualTypeOf<MIDIInputEventMap>();
    });

    it("should resolve MIDIPort events", () => {
        expectTypeOf<EventMapOf<MIDIPort>>()
            .toEqualTypeOf<MIDIPortEventMap>();
    });

    it("should resolve SourceBufferList events", () => {
        expectTypeOf<EventMapOf<SourceBufferList>>()
            .toEqualTypeOf<SourceBufferListEventMap>();
    });

    it("should resolve SourceBuffer events", () => {
        expectTypeOf<EventMapOf<SourceBuffer>>()
            .toEqualTypeOf<SourceBufferEventMap>();
    });

    it("should resolve AbortSignal events", () => {
        expectTypeOf<EventMapOf<AbortSignal>>()
            .toEqualTypeOf<AbortSignalEventMap>();
    });

    it("should resolve OffscreenCanvas events", () => {
        expectTypeOf<EventMapOf<OffscreenCanvas>>()
            .toEqualTypeOf<OffscreenCanvasEventMap>();
    });

    it("should resolve Element events", () => {
        expectTypeOf<EventMapOf<Element>>()
            .toEqualTypeOf<ElementEventMap>();
    });

    it("should resolve GlobalEventHandlers events", () => {
        expectTypeOf<EventMapOf<GlobalEventHandlers>>()
            .toEqualTypeOf<GlobalEventHandlersEventMap>();
    });

    it("should resolve WindowEventHandlers events", () => {
        expectTypeOf<EventMapOf<WindowEventHandlers>>()
            .toEqualTypeOf<WindowEventHandlersEventMap>();
    });

    it("should resolve AbstractWorker events", () => {
        expectTypeOf<EventMapOf<AbstractWorker>>()
            .toEqualTypeOf<AbstractWorkerEventMap>();
    });

    it("should fall back to never for unsupported objects", () => {
        expectTypeOf<EventMapOf<{}>>()
            .toBeNever();
    });
});

describe("EventFunc", () => {
    it("should use the correct event type", () => {
        expectTypeOf<EventFunc<HTMLButtonElement>>()
            .parameter(0)
            .toEqualTypeOf<MouseEvent | Event>();
    });

    it("should narrow events using the event key", () => {
        expectTypeOf<EventFunc<HTMLButtonElement, "click">>()
            .parameter(0)
            .toEqualTypeOf<MouseEvent>();
    });

    it("should use the correct this type", () => {
        expectTypeOf<EventFunc<HTMLButtonElement, "click">>()
            .thisParameter
            .toEqualTypeOf<HTMLButtonElement>();
    });

    it("should return void", () => {
        expectTypeOf<EventFunc<HTMLButtonElement, "click">>()
            .returns
            .toBeVoid();
    });
});

describe("SVGTag", () => {
    it("should accept valid SVG tags", () => {
        expectTypeOf<"svg">().toExtend<SVGTag>();
        expectTypeOf<"path">().toExtend<SVGTag>();
    });

    it("should reject invalid SVG tags", () => {
        expectTypeOf<"invalid">().not.toExtend<SVGTag>();
    });
});

describe("MathMLTag", () => {
    it("should accept valid MathML tags", () => {
        expectTypeOf<"math">().toExtend<MathMLTag>();
        expectTypeOf<"mi">().toExtend<MathMLTag>();
    });

    it("should reject invalid MathML tags", () => {
        expectTypeOf<"invalid">().not.toExtend<MathMLTag>();
    });
});

describe("HTMLElementOf", () => {
    it("should resolve known HTML tags", () => {
        expectTypeOf<El.HTMLEl<"div">>().toEqualTypeOf<HTMLDivElement>();
        expectTypeOf<El.HTMLEl<"input">>().toEqualTypeOf<HTMLInputElement>();
        expectTypeOf<El.HTMLEl<"button">>().toEqualTypeOf<HTMLButtonElement>();
    });

    it("should fall back to HTMLElement for unknown tags", () => {
        expectTypeOf<El.HTMLEl<"unknown">>().toEqualTypeOf<HTMLElement>();
    });

    it("should support generic strings", () => {
        expectTypeOf<El.HTMLEl<string>>().toEqualTypeOf<HTMLElement>();
    });

    it("should distribute over unions", () => {
        expectTypeOf<El.HTMLEl<"div" | "input">>()
            .toEqualTypeOf<HTMLDivElement | HTMLInputElement>();
    });
});

describe("SVGElementOf", () => {
    it("should resolve known SVG tags", () => {
        expectTypeOf<El.SVGEl<"svg">>().toEqualTypeOf<SVGSVGElement>();
        expectTypeOf<El.SVGEl<"path">>().toEqualTypeOf<SVGPathElement>();
        expectTypeOf<El.SVGEl<"circle">>().toEqualTypeOf<SVGCircleElement>();
    });
});

describe("MathMLElementOf", () => {
    it("should resolve known MathML tags", () => {
        expectTypeOf<El.MathMLEl<"math">>().toEqualTypeOf<MathMLElement>();
        expectTypeOf<El.MathMLEl<"annotation">>().toEqualTypeOf<MathMLElement>();
    });
});

describe("HTMLElementTagNameOf", () => {
    it("should extract the correct HTML tag name", () => {
        expectTypeOf<El.HTMLTag<HTMLDivElement>>().toEqualTypeOf<
            "div" | "caption" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p"
        >();
        expectTypeOf<El.HTMLTag<HTMLInputElement>>().toEqualTypeOf<"input">();
        expectTypeOf<El.HTMLTag<HTMLButtonElement>>().toEqualTypeOf<"button">();
    });

    it("should support inherited element types", () => {
        expectTypeOf<El.HTMLTag<HTMLElement>>()
            .toExtend<keyof HTMLElementTagNameMap | keyof HTMLElementDeprecatedTagNameMap>();
    });
});

describe("SVGElementTagNameOf", () => {
    it("should extract the correct SVG tag name", () => {
        expectTypeOf<El.SVGTag<SVGSVGElement>>().toEqualTypeOf<"svg">();
        expectTypeOf<El.SVGTag<SVGPathElement>>().toEqualTypeOf<"path">();
        expectTypeOf<El.SVGTag<SVGCircleElement>>().toEqualTypeOf<"circle">();
    });

    it("should support inherited element types", () => {
        expectTypeOf<El.SVGTag<SVGElement>>()
            .toEqualTypeOf<keyof SVGElementTagNameMap>();
    });
});

describe("MathMLElementTagNameOf", () => {
    it("should extract the correct MathML tag name", () => {
        expectTypeOf<El.MathMLTag<MathMLElement>>()
            .toEqualTypeOf<keyof MathMLElementTagNameMap>();
    });
});