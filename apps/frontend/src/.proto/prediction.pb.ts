/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
//
// THIS IS A GENERATED FILE
// DO NOT MODIFY IT! YOUR CHANGES WILL BE LOST
import {
  GrpcMessage,
  RecursivePartial,
  ToProtobufJSONOptions,
} from '@ngx-grpc/common';
import { BinaryReader, BinaryWriter, ByteSource } from 'google-protobuf';

/**
 * Message implementation for prediction.PredictionProgressRequest
 */
export class PredictionProgressRequest implements GrpcMessage {
  static id = 'prediction.PredictionProgressRequest';

  /**
   * Deserialize binary data to message
   * @param instance message instance
   */
  static deserializeBinary(bytes: ByteSource) {
    const instance = new PredictionProgressRequest();
    PredictionProgressRequest.deserializeBinaryFromReader(
      instance,
      new BinaryReader(bytes)
    );
    return instance;
  }

  /**
   * Check all the properties and set default protobuf values if necessary
   * @param _instance message instance
   */
  static refineValues(_instance: PredictionProgressRequest) {
    _instance.jobId = _instance.jobId || '';
  }

  /**
   * Deserializes / reads binary message into message instance using provided binary reader
   * @param _instance message instance
   * @param _reader binary reader instance
   */
  static deserializeBinaryFromReader(
    _instance: PredictionProgressRequest,
    _reader: BinaryReader
  ) {
    while (_reader.nextField()) {
      if (_reader.isEndGroup()) break;

      switch (_reader.getFieldNumber()) {
        case 1:
          _instance.jobId = _reader.readString();
          break;
        default:
          _reader.skipField();
      }
    }

    PredictionProgressRequest.refineValues(_instance);
  }

  /**
   * Serializes a message to binary format using provided binary reader
   * @param _instance message instance
   * @param _writer binary writer instance
   */
  static serializeBinaryToWriter(
    _instance: PredictionProgressRequest,
    _writer: BinaryWriter
  ) {
    if (_instance.jobId) {
      _writer.writeString(1, _instance.jobId);
    }
  }

  private _jobId: string;

  /**
   * Message constructor. Initializes the properties and applies default Protobuf values if necessary
   * @param _value initial values object or instance of PredictionProgressRequest to deeply clone from
   */
  constructor(_value?: RecursivePartial<PredictionProgressRequest.AsObject>) {
    _value = _value || {};
    this.jobId = _value.jobId;
    PredictionProgressRequest.refineValues(this);
  }
  get jobId(): string {
    return this._jobId;
  }
  set jobId(value: string) {
    this._jobId = value;
  }

  /**
   * Serialize message to binary data
   * @param instance message instance
   */
  serializeBinary() {
    const writer = new BinaryWriter();
    PredictionProgressRequest.serializeBinaryToWriter(this, writer);
    return writer.getResultBuffer();
  }

  /**
   * Cast message to standard JavaScript object (all non-primitive values are deeply cloned)
   */
  toObject(): PredictionProgressRequest.AsObject {
    return {
      jobId: this.jobId,
    };
  }

  /**
   * Convenience method to support JSON.stringify(message), replicates the structure of toObject()
   */
  toJSON() {
    return this.toObject();
  }

  /**
   * Cast message to JSON using protobuf JSON notation: https://developers.google.com/protocol-buffers/docs/proto3#json
   * Attention: output differs from toObject() e.g. enums are represented as names and not as numbers, Timestamp is an ISO Date string format etc.
   * If the message itself or some of descendant messages is google.protobuf.Any, you MUST provide a message pool as options. If not, the messagePool is not required
   */
  toProtobufJSON(
    // @ts-ignore
    options?: ToProtobufJSONOptions
  ): PredictionProgressRequest.AsProtobufJSON {
    return {
      jobId: this.jobId,
    };
  }
}
export module PredictionProgressRequest {
  /**
   * Standard JavaScript object representation for PredictionProgressRequest
   */
  export interface AsObject {
    jobId: string;
  }

  /**
   * Protobuf JSON representation for PredictionProgressRequest
   */
  export interface AsProtobufJSON {
    jobId: string;
  }
}

/**
 * Message implementation for prediction.PredictionProgressResponse
 */
export class PredictionProgressResponse implements GrpcMessage {
  static id = 'prediction.PredictionProgressResponse';

  /**
   * Deserialize binary data to message
   * @param instance message instance
   */
  static deserializeBinary(bytes: ByteSource) {
    const instance = new PredictionProgressResponse();
    PredictionProgressResponse.deserializeBinaryFromReader(
      instance,
      new BinaryReader(bytes)
    );
    return instance;
  }

  /**
   * Check all the properties and set default protobuf values if necessary
   * @param _instance message instance
   */
  static refineValues(_instance: PredictionProgressResponse) {
    _instance.progress = _instance.progress || 0;
    _instance.result = _instance.result || [];
  }

  /**
   * Deserializes / reads binary message into message instance using provided binary reader
   * @param _instance message instance
   * @param _reader binary reader instance
   */
  static deserializeBinaryFromReader(
    _instance: PredictionProgressResponse,
    _reader: BinaryReader
  ) {
    while (_reader.nextField()) {
      if (_reader.isEndGroup()) break;

      switch (_reader.getFieldNumber()) {
        case 1:
          _instance.progress = _reader.readInt32();
          break;
        case 2:
          (_instance.result = _instance.result || []).push(
            ...(_reader.readPackedInt32() || [])
          );
          break;
        default:
          _reader.skipField();
      }
    }

    PredictionProgressResponse.refineValues(_instance);
  }

  /**
   * Serializes a message to binary format using provided binary reader
   * @param _instance message instance
   * @param _writer binary writer instance
   */
  static serializeBinaryToWriter(
    _instance: PredictionProgressResponse,
    _writer: BinaryWriter
  ) {
    if (_instance.progress) {
      _writer.writeInt32(1, _instance.progress);
    }
    if (_instance.result && _instance.result.length) {
      _writer.writePackedInt32(2, _instance.result);
    }
  }

  private _progress: number;
  private _result: number[];

  /**
   * Message constructor. Initializes the properties and applies default Protobuf values if necessary
   * @param _value initial values object or instance of PredictionProgressResponse to deeply clone from
   */
  constructor(_value?: RecursivePartial<PredictionProgressResponse.AsObject>) {
    _value = _value || {};
    this.progress = _value.progress;
    this.result = (_value.result || []).slice();
    PredictionProgressResponse.refineValues(this);
  }
  get progress(): number {
    return this._progress;
  }
  set progress(value: number) {
    this._progress = value;
  }
  get result(): number[] {
    return this._result;
  }
  set result(value: number[]) {
    this._result = value;
  }

  /**
   * Serialize message to binary data
   * @param instance message instance
   */
  serializeBinary() {
    const writer = new BinaryWriter();
    PredictionProgressResponse.serializeBinaryToWriter(this, writer);
    return writer.getResultBuffer();
  }

  /**
   * Cast message to standard JavaScript object (all non-primitive values are deeply cloned)
   */
  toObject(): PredictionProgressResponse.AsObject {
    return {
      progress: this.progress,
      result: (this.result || []).slice(),
    };
  }

  /**
   * Convenience method to support JSON.stringify(message), replicates the structure of toObject()
   */
  toJSON() {
    return this.toObject();
  }

  /**
   * Cast message to JSON using protobuf JSON notation: https://developers.google.com/protocol-buffers/docs/proto3#json
   * Attention: output differs from toObject() e.g. enums are represented as names and not as numbers, Timestamp is an ISO Date string format etc.
   * If the message itself or some of descendant messages is google.protobuf.Any, you MUST provide a message pool as options. If not, the messagePool is not required
   */
  toProtobufJSON(
    // @ts-ignore
    options?: ToProtobufJSONOptions
  ): PredictionProgressResponse.AsProtobufJSON {
    return {
      progress: this.progress,
      result: (this.result || []).slice(),
    };
  }
}
export module PredictionProgressResponse {
  /**
   * Standard JavaScript object representation for PredictionProgressResponse
   */
  export interface AsObject {
    progress: number;
    result: number[];
  }

  /**
   * Protobuf JSON representation for PredictionProgressResponse
   */
  export interface AsProtobufJSON {
    progress: number;
    result: number[];
  }
}
