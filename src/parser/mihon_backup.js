/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars*/
import * as $protobuf from "protobufjs/minimal";

// Common aliases
const $Reader = $protobuf.Reader, $util = $protobuf.util;

// Exported root namespace
const $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});

export const Backup = $root.Backup = (() => {

    /**
     * Properties of a Backup.
     * @exports IBackup
     * @interface IBackup
     * @property {Array.<IBackupManga>|null} [backupManga] Backup backupManga
     */

    /**
     * Constructs a new Backup.
     * @exports Backup
     * @classdesc Represents a Backup.
     * @implements IBackup
     * @constructor
     * @param {IBackup=} [properties] Properties to set
     */
    function Backup(properties) {
        this.backupManga = [];
        if (properties)
            for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                if (properties[keys[i]] != null && keys[i] !== "__proto__")
                    this[keys[i]] = properties[keys[i]];
    }

    /**
     * Backup backupManga.
     * @member {Array.<IBackupManga>} backupManga
     * @memberof Backup
     * @instance
     */
    Backup.prototype.backupManga = $util.emptyArray;

    /**
     * Creates a new Backup instance using the specified properties.
     * @function create
     * @memberof Backup
     * @static
     * @param {IBackup=} [properties] Properties to set
     * @returns {Backup} Backup instance
     */
    Backup.create = function create(properties) {
        return new Backup(properties);
    };

    /**
     * Decodes a Backup message from the specified reader or buffer.
     * @function decode
     * @memberof Backup
     * @static
     * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
     * @param {number} [length] Message length if known beforehand
     * @returns {Backup} Backup
     * @throws {Error} If the payload is not a reader or valid buffer
     * @throws {$protobuf.util.ProtocolError} If required fields are missing
     */
    Backup.decode = function decode(reader, length, error, long) {
        if (!(reader instanceof $Reader))
            reader = $Reader.create(reader);
        if (long === undefined)
            long = 0;
        if (long > $Reader.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let end, message;
        if (length === undefined)
            end = reader.len;
        else {
            end = reader.pos + length;
            if (end > reader.len)
                throw RangeError("index out of range");
            length = reader.len;
            reader.len = end;
        }
        message = new $root.Backup();
        while (reader.pos < end) {
            let tag = reader.uint32();
            if (tag === error)
                break;
            switch (tag >>> 3) {
            case 1: {
                    if (!(message.backupManga && message.backupManga.length))
                        message.backupManga = [];
                    message.backupManga.push($root.BackupManga.decode(reader, reader.uint32(), undefined, long + 1));
                    break;
                }
            default:
                reader.skipType(tag & 7, long);
                break;
            }
        }
        if (length !== undefined) {
            if (reader.pos !== end)
                throw RangeError("index out of range");
            reader.len = length;
        }
        return message;
    };

    /**
     * Creates a Backup message from a plain object. Also converts values to their respective internal types.
     * @function fromObject
     * @memberof Backup
     * @static
     * @param {Object.<string,*>} object Plain object
     * @returns {Backup} Backup
     */
    Backup.fromObject = function fromObject(object, long) {
        if (object instanceof $root.Backup)
            return object;
        if (!$util.isObject(object))
            throw TypeError(".Backup: object expected");
        if (long === undefined)
            long = 0;
        if (long > $util.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let message = new $root.Backup();
        if (object.backupManga) {
            if (!Array.isArray(object.backupManga))
                throw TypeError(".Backup.backupManga: array expected");
            message.backupManga = [];
            for (let i = 0; i < object.backupManga.length; ++i) {
                if (!$util.isObject(object.backupManga[i]))
                    throw TypeError(".Backup.backupManga: object expected");
                message.backupManga[i] = $root.BackupManga.fromObject(object.backupManga[i], long + 1);
            }
        }
        return message;
    };

    /**
     * Creates a plain object from a Backup message. Also converts values to other types if specified.
     * @function toObject
     * @memberof Backup
     * @static
     * @param {Backup} message Backup
     * @param {$protobuf.IConversionOptions} [options] Conversion options
     * @returns {Object.<string,*>} Plain object
     */
    Backup.toObject = function toObject(message, options, q) {
        if (!options)
            options = {};
        if (q === undefined)
            q = 0;
        if (q > $util.recursionLimit)
            throw Error("max depth exceeded");
        let object = {};
        if (options.arrays || options.defaults)
            object.backupManga = [];
        if (message.backupManga && message.backupManga.length) {
            object.backupManga = [];
            for (let j = 0; j < message.backupManga.length; ++j)
                object.backupManga[j] = $root.BackupManga.toObject(message.backupManga[j], options, q + 1);
        }
        return object;
    };

    /**
     * Converts this Backup to JSON.
     * @function toJSON
     * @memberof Backup
     * @instance
     * @returns {Object.<string,*>} JSON object
     */
    Backup.prototype.toJSON = function toJSON() {
        return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
    };

    /**
     * Gets the default type url for Backup
     * @function getTypeUrl
     * @memberof Backup
     * @static
     * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
     * @returns {string} The default type url
     */
    Backup.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
        if (typeUrlPrefix === undefined) {
            typeUrlPrefix = "type.googleapis.com";
        }
        return typeUrlPrefix + "/Backup";
    };

    return Backup;
})();

export const BackupManga = $root.BackupManga = (() => {

    /**
     * Properties of a BackupManga.
     * @exports IBackupManga
     * @interface IBackupManga
     * @property {number|Long} source BackupManga source
     * @property {string} url BackupManga url
     * @property {string|null} [title] BackupManga title
     * @property {string|null} [artist] BackupManga artist
     * @property {string|null} [author] BackupManga author
     * @property {Array.<string>|null} [genre] BackupManga genre
     * @property {string|null} [thumbnailUrl] BackupManga thumbnailUrl
     * @property {Array.<IBackupChapter>|null} [chapters] BackupManga chapters
     * @property {Array.<IBackupHistory>|null} [history] BackupManga history
     */

    /**
     * Constructs a new BackupManga.
     * @exports BackupManga
     * @classdesc Represents a BackupManga.
     * @implements IBackupManga
     * @constructor
     * @param {IBackupManga=} [properties] Properties to set
     */
    function BackupManga(properties) {
        this.genre = [];
        this.chapters = [];
        this.history = [];
        if (properties)
            for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                if (properties[keys[i]] != null && keys[i] !== "__proto__")
                    this[keys[i]] = properties[keys[i]];
    }

    /**
     * BackupManga source.
     * @member {number|Long} source
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.source = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

    /**
     * BackupManga url.
     * @member {string} url
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.url = "";

    /**
     * BackupManga title.
     * @member {string} title
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.title = "";

    /**
     * BackupManga artist.
     * @member {string} artist
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.artist = "";

    /**
     * BackupManga author.
     * @member {string} author
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.author = "";

    /**
     * BackupManga genre.
     * @member {Array.<string>} genre
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.genre = $util.emptyArray;

    /**
     * BackupManga thumbnailUrl.
     * @member {string} thumbnailUrl
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.thumbnailUrl = "";

    /**
     * BackupManga chapters.
     * @member {Array.<IBackupChapter>} chapters
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.chapters = $util.emptyArray;

    /**
     * BackupManga history.
     * @member {Array.<IBackupHistory>} history
     * @memberof BackupManga
     * @instance
     */
    BackupManga.prototype.history = $util.emptyArray;

    /**
     * Creates a new BackupManga instance using the specified properties.
     * @function create
     * @memberof BackupManga
     * @static
     * @param {IBackupManga=} [properties] Properties to set
     * @returns {BackupManga} BackupManga instance
     */
    BackupManga.create = function create(properties) {
        return new BackupManga(properties);
    };

    /**
     * Decodes a BackupManga message from the specified reader or buffer.
     * @function decode
     * @memberof BackupManga
     * @static
     * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
     * @param {number} [length] Message length if known beforehand
     * @returns {BackupManga} BackupManga
     * @throws {Error} If the payload is not a reader or valid buffer
     * @throws {$protobuf.util.ProtocolError} If required fields are missing
     */
    BackupManga.decode = function decode(reader, length, error, long) {
        if (!(reader instanceof $Reader))
            reader = $Reader.create(reader);
        if (long === undefined)
            long = 0;
        if (long > $Reader.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let end, message;
        if (length === undefined)
            end = reader.len;
        else {
            end = reader.pos + length;
            if (end > reader.len)
                throw RangeError("index out of range");
            length = reader.len;
            reader.len = end;
        }
        message = new $root.BackupManga();
        while (reader.pos < end) {
            let tag = reader.uint32();
            if (tag === error)
                break;
            switch (tag >>> 3) {
            case 1: {
                    message.source = reader.int64();
                    break;
                }
            case 2: {
                    message.url = reader.string();
                    break;
                }
            case 3: {
                    message.title = reader.string();
                    break;
                }
            case 4: {
                    message.artist = reader.string();
                    break;
                }
            case 5: {
                    message.author = reader.string();
                    break;
                }
            case 7: {
                    if (!(message.genre && message.genre.length))
                        message.genre = [];
                    message.genre.push(reader.string());
                    break;
                }
            case 9: {
                    message.thumbnailUrl = reader.string();
                    break;
                }
            case 16: {
                    if (!(message.chapters && message.chapters.length))
                        message.chapters = [];
                    message.chapters.push($root.BackupChapter.decode(reader, reader.uint32(), undefined, long + 1));
                    break;
                }
            case 104: {
                    if (!(message.history && message.history.length))
                        message.history = [];
                    message.history.push($root.BackupHistory.decode(reader, reader.uint32(), undefined, long + 1));
                    break;
                }
            default:
                reader.skipType(tag & 7, long);
                break;
            }
        }
        if (length !== undefined) {
            if (reader.pos !== end)
                throw RangeError("index out of range");
            reader.len = length;
        }
        if (!Object.hasOwnProperty.call(message, "source"))
            throw $util.ProtocolError("missing required 'source'", { instance: message });
        if (!Object.hasOwnProperty.call(message, "url"))
            throw $util.ProtocolError("missing required 'url'", { instance: message });
        return message;
    };

    /**
     * Creates a BackupManga message from a plain object. Also converts values to their respective internal types.
     * @function fromObject
     * @memberof BackupManga
     * @static
     * @param {Object.<string,*>} object Plain object
     * @returns {BackupManga} BackupManga
     */
    BackupManga.fromObject = function fromObject(object, long) {
        if (object instanceof $root.BackupManga)
            return object;
        if (!$util.isObject(object))
            throw TypeError(".BackupManga: object expected");
        if (long === undefined)
            long = 0;
        if (long > $util.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let message = new $root.BackupManga();
        if (object.source != null)
            if ($util.Long)
                message.source = $util.Long.fromValue(object.source, false);
            else if (typeof object.source === "string")
                message.source = parseInt(object.source, 10);
            else if (typeof object.source === "number")
                message.source = object.source;
            else if (typeof object.source === "object")
                message.source = new $util.LongBits(object.source.low >>> 0, object.source.high >>> 0).toNumber();
        if (object.url != null)
            message.url = String(object.url);
        if (object.title != null)
            message.title = String(object.title);
        if (object.artist != null)
            message.artist = String(object.artist);
        if (object.author != null)
            message.author = String(object.author);
        if (object.genre) {
            if (!Array.isArray(object.genre))
                throw TypeError(".BackupManga.genre: array expected");
            message.genre = [];
            for (let i = 0; i < object.genre.length; ++i)
                message.genre[i] = String(object.genre[i]);
        }
        if (object.thumbnailUrl != null)
            message.thumbnailUrl = String(object.thumbnailUrl);
        if (object.chapters) {
            if (!Array.isArray(object.chapters))
                throw TypeError(".BackupManga.chapters: array expected");
            message.chapters = [];
            for (let i = 0; i < object.chapters.length; ++i) {
                if (!$util.isObject(object.chapters[i]))
                    throw TypeError(".BackupManga.chapters: object expected");
                message.chapters[i] = $root.BackupChapter.fromObject(object.chapters[i], long + 1);
            }
        }
        if (object.history) {
            if (!Array.isArray(object.history))
                throw TypeError(".BackupManga.history: array expected");
            message.history = [];
            for (let i = 0; i < object.history.length; ++i) {
                if (!$util.isObject(object.history[i]))
                    throw TypeError(".BackupManga.history: object expected");
                message.history[i] = $root.BackupHistory.fromObject(object.history[i], long + 1);
            }
        }
        return message;
    };

    /**
     * Creates a plain object from a BackupManga message. Also converts values to other types if specified.
     * @function toObject
     * @memberof BackupManga
     * @static
     * @param {BackupManga} message BackupManga
     * @param {$protobuf.IConversionOptions} [options] Conversion options
     * @returns {Object.<string,*>} Plain object
     */
    BackupManga.toObject = function toObject(message, options, q) {
        if (!options)
            options = {};
        if (q === undefined)
            q = 0;
        if (q > $util.recursionLimit)
            throw Error("max depth exceeded");
        let object = {};
        if (options.arrays || options.defaults) {
            object.genre = [];
            object.chapters = [];
            object.history = [];
        }
        if (options.defaults) {
            if ($util.Long) {
                let long = new $util.Long(0, 0, false);
                object.source = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
            } else
                object.source = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
            object.url = "";
            object.title = "";
            object.artist = "";
            object.author = "";
            object.thumbnailUrl = "";
        }
        if (message.source != null && Object.hasOwnProperty.call(message, "source"))
            if (typeof BigInt !== "undefined" && options.longs === BigInt)
                object.source = typeof message.source === "number" ? BigInt(message.source) : $util.Long.fromBits(message.source.low >>> 0, message.source.high >>> 0, false).toBigInt();
            else if (typeof message.source === "number")
                object.source = options.longs === String ? String(message.source) : message.source;
            else
                object.source = options.longs === String ? $util.Long.prototype.toString.call(message.source) : options.longs === Number ? new $util.LongBits(message.source.low >>> 0, message.source.high >>> 0).toNumber() : message.source;
        if (message.url != null && Object.hasOwnProperty.call(message, "url"))
            object.url = message.url;
        if (message.title != null && Object.hasOwnProperty.call(message, "title"))
            object.title = message.title;
        if (message.artist != null && Object.hasOwnProperty.call(message, "artist"))
            object.artist = message.artist;
        if (message.author != null && Object.hasOwnProperty.call(message, "author"))
            object.author = message.author;
        if (message.genre && message.genre.length) {
            object.genre = [];
            for (let j = 0; j < message.genre.length; ++j)
                object.genre[j] = message.genre[j];
        }
        if (message.thumbnailUrl != null && Object.hasOwnProperty.call(message, "thumbnailUrl"))
            object.thumbnailUrl = message.thumbnailUrl;
        if (message.chapters && message.chapters.length) {
            object.chapters = [];
            for (let j = 0; j < message.chapters.length; ++j)
                object.chapters[j] = $root.BackupChapter.toObject(message.chapters[j], options, q + 1);
        }
        if (message.history && message.history.length) {
            object.history = [];
            for (let j = 0; j < message.history.length; ++j)
                object.history[j] = $root.BackupHistory.toObject(message.history[j], options, q + 1);
        }
        return object;
    };

    /**
     * Converts this BackupManga to JSON.
     * @function toJSON
     * @memberof BackupManga
     * @instance
     * @returns {Object.<string,*>} JSON object
     */
    BackupManga.prototype.toJSON = function toJSON() {
        return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
    };

    /**
     * Gets the default type url for BackupManga
     * @function getTypeUrl
     * @memberof BackupManga
     * @static
     * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
     * @returns {string} The default type url
     */
    BackupManga.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
        if (typeUrlPrefix === undefined) {
            typeUrlPrefix = "type.googleapis.com";
        }
        return typeUrlPrefix + "/BackupManga";
    };

    return BackupManga;
})();

export const BackupChapter = $root.BackupChapter = (() => {

    /**
     * Properties of a BackupChapter.
     * @exports IBackupChapter
     * @interface IBackupChapter
     * @property {string} url BackupChapter url
     * @property {string} name BackupChapter name
     * @property {boolean|null} [read] BackupChapter read
     * @property {number|null} [chapterNumber] BackupChapter chapterNumber
     */

    /**
     * Constructs a new BackupChapter.
     * @exports BackupChapter
     * @classdesc Represents a BackupChapter.
     * @implements IBackupChapter
     * @constructor
     * @param {IBackupChapter=} [properties] Properties to set
     */
    function BackupChapter(properties) {
        if (properties)
            for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                if (properties[keys[i]] != null && keys[i] !== "__proto__")
                    this[keys[i]] = properties[keys[i]];
    }

    /**
     * BackupChapter url.
     * @member {string} url
     * @memberof BackupChapter
     * @instance
     */
    BackupChapter.prototype.url = "";

    /**
     * BackupChapter name.
     * @member {string} name
     * @memberof BackupChapter
     * @instance
     */
    BackupChapter.prototype.name = "";

    /**
     * BackupChapter read.
     * @member {boolean} read
     * @memberof BackupChapter
     * @instance
     */
    BackupChapter.prototype.read = false;

    /**
     * BackupChapter chapterNumber.
     * @member {number} chapterNumber
     * @memberof BackupChapter
     * @instance
     */
    BackupChapter.prototype.chapterNumber = 0;

    /**
     * Creates a new BackupChapter instance using the specified properties.
     * @function create
     * @memberof BackupChapter
     * @static
     * @param {IBackupChapter=} [properties] Properties to set
     * @returns {BackupChapter} BackupChapter instance
     */
    BackupChapter.create = function create(properties) {
        return new BackupChapter(properties);
    };

    /**
     * Decodes a BackupChapter message from the specified reader or buffer.
     * @function decode
     * @memberof BackupChapter
     * @static
     * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
     * @param {number} [length] Message length if known beforehand
     * @returns {BackupChapter} BackupChapter
     * @throws {Error} If the payload is not a reader or valid buffer
     * @throws {$protobuf.util.ProtocolError} If required fields are missing
     */
    BackupChapter.decode = function decode(reader, length, error, long) {
        if (!(reader instanceof $Reader))
            reader = $Reader.create(reader);
        if (long === undefined)
            long = 0;
        if (long > $Reader.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let end, message;
        if (length === undefined)
            end = reader.len;
        else {
            end = reader.pos + length;
            if (end > reader.len)
                throw RangeError("index out of range");
            length = reader.len;
            reader.len = end;
        }
        message = new $root.BackupChapter();
        while (reader.pos < end) {
            let tag = reader.uint32();
            if (tag === error)
                break;
            switch (tag >>> 3) {
            case 1: {
                    message.url = reader.string();
                    break;
                }
            case 2: {
                    message.name = reader.string();
                    break;
                }
            case 4: {
                    message.read = reader.bool();
                    break;
                }
            case 9: {
                    message.chapterNumber = reader.float();
                    break;
                }
            default:
                reader.skipType(tag & 7, long);
                break;
            }
        }
        if (length !== undefined) {
            if (reader.pos !== end)
                throw RangeError("index out of range");
            reader.len = length;
        }
        if (!Object.hasOwnProperty.call(message, "url"))
            throw $util.ProtocolError("missing required 'url'", { instance: message });
        if (!Object.hasOwnProperty.call(message, "name"))
            throw $util.ProtocolError("missing required 'name'", { instance: message });
        return message;
    };

    /**
     * Creates a BackupChapter message from a plain object. Also converts values to their respective internal types.
     * @function fromObject
     * @memberof BackupChapter
     * @static
     * @param {Object.<string,*>} object Plain object
     * @returns {BackupChapter} BackupChapter
     */
    BackupChapter.fromObject = function fromObject(object, long) {
        if (object instanceof $root.BackupChapter)
            return object;
        if (!$util.isObject(object))
            throw TypeError(".BackupChapter: object expected");
        if (long === undefined)
            long = 0;
        if (long > $util.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let message = new $root.BackupChapter();
        if (object.url != null)
            message.url = String(object.url);
        if (object.name != null)
            message.name = String(object.name);
        if (object.read != null)
            message.read = Boolean(object.read);
        if (object.chapterNumber != null)
            message.chapterNumber = Number(object.chapterNumber);
        return message;
    };

    /**
     * Creates a plain object from a BackupChapter message. Also converts values to other types if specified.
     * @function toObject
     * @memberof BackupChapter
     * @static
     * @param {BackupChapter} message BackupChapter
     * @param {$protobuf.IConversionOptions} [options] Conversion options
     * @returns {Object.<string,*>} Plain object
     */
    BackupChapter.toObject = function toObject(message, options, q) {
        if (!options)
            options = {};
        if (q === undefined)
            q = 0;
        if (q > $util.recursionLimit)
            throw Error("max depth exceeded");
        let object = {};
        if (options.defaults) {
            object.url = "";
            object.name = "";
            object.read = false;
            object.chapterNumber = 0;
        }
        if (message.url != null && Object.hasOwnProperty.call(message, "url"))
            object.url = message.url;
        if (message.name != null && Object.hasOwnProperty.call(message, "name"))
            object.name = message.name;
        if (message.read != null && Object.hasOwnProperty.call(message, "read"))
            object.read = message.read;
        if (message.chapterNumber != null && Object.hasOwnProperty.call(message, "chapterNumber"))
            object.chapterNumber = options.json && !isFinite(message.chapterNumber) ? String(message.chapterNumber) : message.chapterNumber;
        return object;
    };

    /**
     * Converts this BackupChapter to JSON.
     * @function toJSON
     * @memberof BackupChapter
     * @instance
     * @returns {Object.<string,*>} JSON object
     */
    BackupChapter.prototype.toJSON = function toJSON() {
        return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
    };

    /**
     * Gets the default type url for BackupChapter
     * @function getTypeUrl
     * @memberof BackupChapter
     * @static
     * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
     * @returns {string} The default type url
     */
    BackupChapter.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
        if (typeUrlPrefix === undefined) {
            typeUrlPrefix = "type.googleapis.com";
        }
        return typeUrlPrefix + "/BackupChapter";
    };

    return BackupChapter;
})();

export const BackupHistory = $root.BackupHistory = (() => {

    /**
     * Properties of a BackupHistory.
     * @exports IBackupHistory
     * @interface IBackupHistory
     * @property {string} url BackupHistory url
     * @property {number|Long} lastRead BackupHistory lastRead
     * @property {number|Long|null} [readDuration] BackupHistory readDuration
     */

    /**
     * Constructs a new BackupHistory.
     * @exports BackupHistory
     * @classdesc Represents a BackupHistory.
     * @implements IBackupHistory
     * @constructor
     * @param {IBackupHistory=} [properties] Properties to set
     */
    function BackupHistory(properties) {
        if (properties)
            for (let keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                if (properties[keys[i]] != null && keys[i] !== "__proto__")
                    this[keys[i]] = properties[keys[i]];
    }

    /**
     * BackupHistory url.
     * @member {string} url
     * @memberof BackupHistory
     * @instance
     */
    BackupHistory.prototype.url = "";

    /**
     * BackupHistory lastRead.
     * @member {number|Long} lastRead
     * @memberof BackupHistory
     * @instance
     */
    BackupHistory.prototype.lastRead = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

    /**
     * BackupHistory readDuration.
     * @member {number|Long} readDuration
     * @memberof BackupHistory
     * @instance
     */
    BackupHistory.prototype.readDuration = $util.Long ? $util.Long.fromBits(0,0,false) : 0;

    /**
     * Creates a new BackupHistory instance using the specified properties.
     * @function create
     * @memberof BackupHistory
     * @static
     * @param {IBackupHistory=} [properties] Properties to set
     * @returns {BackupHistory} BackupHistory instance
     */
    BackupHistory.create = function create(properties) {
        return new BackupHistory(properties);
    };

    /**
     * Decodes a BackupHistory message from the specified reader or buffer.
     * @function decode
     * @memberof BackupHistory
     * @static
     * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
     * @param {number} [length] Message length if known beforehand
     * @returns {BackupHistory} BackupHistory
     * @throws {Error} If the payload is not a reader or valid buffer
     * @throws {$protobuf.util.ProtocolError} If required fields are missing
     */
    BackupHistory.decode = function decode(reader, length, error, long) {
        if (!(reader instanceof $Reader))
            reader = $Reader.create(reader);
        if (long === undefined)
            long = 0;
        if (long > $Reader.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let end, message;
        if (length === undefined)
            end = reader.len;
        else {
            end = reader.pos + length;
            if (end > reader.len)
                throw RangeError("index out of range");
            length = reader.len;
            reader.len = end;
        }
        message = new $root.BackupHistory();
        while (reader.pos < end) {
            let tag = reader.uint32();
            if (tag === error)
                break;
            switch (tag >>> 3) {
            case 1: {
                    message.url = reader.string();
                    break;
                }
            case 2: {
                    message.lastRead = reader.int64();
                    break;
                }
            case 3: {
                    message.readDuration = reader.int64();
                    break;
                }
            default:
                reader.skipType(tag & 7, long);
                break;
            }
        }
        if (length !== undefined) {
            if (reader.pos !== end)
                throw RangeError("index out of range");
            reader.len = length;
        }
        if (!Object.hasOwnProperty.call(message, "url"))
            throw $util.ProtocolError("missing required 'url'", { instance: message });
        if (!Object.hasOwnProperty.call(message, "lastRead"))
            throw $util.ProtocolError("missing required 'lastRead'", { instance: message });
        return message;
    };

    /**
     * Creates a BackupHistory message from a plain object. Also converts values to their respective internal types.
     * @function fromObject
     * @memberof BackupHistory
     * @static
     * @param {Object.<string,*>} object Plain object
     * @returns {BackupHistory} BackupHistory
     */
    BackupHistory.fromObject = function fromObject(object, long) {
        if (object instanceof $root.BackupHistory)
            return object;
        if (!$util.isObject(object))
            throw TypeError(".BackupHistory: object expected");
        if (long === undefined)
            long = 0;
        if (long > $util.recursionLimit)
            throw Error("maximum nesting depth exceeded");
        let message = new $root.BackupHistory();
        if (object.url != null)
            message.url = String(object.url);
        if (object.lastRead != null)
            if ($util.Long)
                message.lastRead = $util.Long.fromValue(object.lastRead, false);
            else if (typeof object.lastRead === "string")
                message.lastRead = parseInt(object.lastRead, 10);
            else if (typeof object.lastRead === "number")
                message.lastRead = object.lastRead;
            else if (typeof object.lastRead === "object")
                message.lastRead = new $util.LongBits(object.lastRead.low >>> 0, object.lastRead.high >>> 0).toNumber();
        if (object.readDuration != null)
            if ($util.Long)
                message.readDuration = $util.Long.fromValue(object.readDuration, false);
            else if (typeof object.readDuration === "string")
                message.readDuration = parseInt(object.readDuration, 10);
            else if (typeof object.readDuration === "number")
                message.readDuration = object.readDuration;
            else if (typeof object.readDuration === "object")
                message.readDuration = new $util.LongBits(object.readDuration.low >>> 0, object.readDuration.high >>> 0).toNumber();
        return message;
    };

    /**
     * Creates a plain object from a BackupHistory message. Also converts values to other types if specified.
     * @function toObject
     * @memberof BackupHistory
     * @static
     * @param {BackupHistory} message BackupHistory
     * @param {$protobuf.IConversionOptions} [options] Conversion options
     * @returns {Object.<string,*>} Plain object
     */
    BackupHistory.toObject = function toObject(message, options, q) {
        if (!options)
            options = {};
        if (q === undefined)
            q = 0;
        if (q > $util.recursionLimit)
            throw Error("max depth exceeded");
        let object = {};
        if (options.defaults) {
            object.url = "";
            if ($util.Long) {
                let long = new $util.Long(0, 0, false);
                object.lastRead = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
            } else
                object.lastRead = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
            if ($util.Long) {
                let long = new $util.Long(0, 0, false);
                object.readDuration = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
            } else
                object.readDuration = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
        }
        if (message.url != null && Object.hasOwnProperty.call(message, "url"))
            object.url = message.url;
        if (message.lastRead != null && Object.hasOwnProperty.call(message, "lastRead"))
            if (typeof BigInt !== "undefined" && options.longs === BigInt)
                object.lastRead = typeof message.lastRead === "number" ? BigInt(message.lastRead) : $util.Long.fromBits(message.lastRead.low >>> 0, message.lastRead.high >>> 0, false).toBigInt();
            else if (typeof message.lastRead === "number")
                object.lastRead = options.longs === String ? String(message.lastRead) : message.lastRead;
            else
                object.lastRead = options.longs === String ? $util.Long.prototype.toString.call(message.lastRead) : options.longs === Number ? new $util.LongBits(message.lastRead.low >>> 0, message.lastRead.high >>> 0).toNumber() : message.lastRead;
        if (message.readDuration != null && Object.hasOwnProperty.call(message, "readDuration"))
            if (typeof BigInt !== "undefined" && options.longs === BigInt)
                object.readDuration = typeof message.readDuration === "number" ? BigInt(message.readDuration) : $util.Long.fromBits(message.readDuration.low >>> 0, message.readDuration.high >>> 0, false).toBigInt();
            else if (typeof message.readDuration === "number")
                object.readDuration = options.longs === String ? String(message.readDuration) : message.readDuration;
            else
                object.readDuration = options.longs === String ? $util.Long.prototype.toString.call(message.readDuration) : options.longs === Number ? new $util.LongBits(message.readDuration.low >>> 0, message.readDuration.high >>> 0).toNumber() : message.readDuration;
        return object;
    };

    /**
     * Converts this BackupHistory to JSON.
     * @function toJSON
     * @memberof BackupHistory
     * @instance
     * @returns {Object.<string,*>} JSON object
     */
    BackupHistory.prototype.toJSON = function toJSON() {
        return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
    };

    /**
     * Gets the default type url for BackupHistory
     * @function getTypeUrl
     * @memberof BackupHistory
     * @static
     * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
     * @returns {string} The default type url
     */
    BackupHistory.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
        if (typeUrlPrefix === undefined) {
            typeUrlPrefix = "type.googleapis.com";
        }
        return typeUrlPrefix + "/BackupHistory";
    };

    return BackupHistory;
})();

export { $root as default };
