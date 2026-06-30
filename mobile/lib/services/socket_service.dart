import 'package:socket_io_client/socket_io_client.dart' as io;
import '../utils/constants.dart';
import 'auth_service.dart';

/// Manages the Socket.io connection for real-time notifications, chat, and
/// refill/appointment updates.
class SocketService {
  static final SocketService _instance = SocketService._internal();
  factory SocketService() => _instance;
  SocketService._internal();

  io.Socket? _socket;

  Future<void> connect() async {
    if (_socket != null && _socket!.connected) return;
    final token = await AuthService().token();
    if (token == null) return;

    _socket = io.io(
      AppConfig.socketUrl,
      io.OptionBuilder()
          .setTransports(['websocket'])
          .disableAutoConnect()
          .setAuth({'token': token})
          .build(),
    );
    _socket!.connect();
  }

  void on(String event, void Function(dynamic) handler) => _socket?.on(event, handler);

  void off(String event) => _socket?.off(event);

  void disconnect() {
    _socket?.disconnect();
    _socket?.dispose();
    _socket = null;
  }
}
