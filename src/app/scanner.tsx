import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, spacing } from '@/styles/global';

export default function ScannerScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const handleBarcodeScanned = ({ data }: { data: string }) => {
        if (scanned) return;
        setScanned(true);
/* 
        router.setParams({ barcode: data });
        router.back();
 */
        router.replace({
            pathname: '/(tabs)',
            params: { barcode: data },
        });
    };

    if (!permission) {
        return (
            <View style={styles.center}>
                <Text> Carregando permissões da câmera...</Text>
            </View>
        );
    };


    // ---------------------------------------------------------
    // Se a permissão ainda não foi concedida, mostramos uma tela
    // explicando o porquê e com botão para solicitar.
    //
    // Importante: no Android, negar a permissão duas vezes faz o
    // sistema parar de mostrar o popup. O usuário precisa ir às
    // configurações do app manualmente. Por isso a mensagem.
    // ---------------------------------------------------------

    if (!permission.granted) {
        return (
            <View style={styles.center}>
                <Text style={styles.permissionText}>
                    Você precisa conceder permissões para uso da câmera para fazer a leitura do código de barras.
                </Text>
                <TouchableOpacity style={styles.button} onPress={() => requestPermission()}>
                    <Text style={styles.buttonText}>
                        Permitir câmera
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    // ---------------------------------------------------------
    // Renderiza a câmera.
    //
    // barcodeScannerSettings: define quais tipos de código queremos.
    // Limitar os tipos acelera a leitura (a câmera não fica procurando
    // todos os formatos possíveis).
    //
    // onBarcodeScanned: callback disparado a cada leitura. Por isso
    // o controle 'scanned' — sem ele, o callback dispara várias vezes
    // por segundo enquanto a câmera estiver apontada para o código.
    // ---------------------------------------------------------

    return (
        <View style={styles.container}>
            <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{
                    barcodeTypes: ['ean13', 'ean8', 'code128', 'upc_a', 'upc_e']
                }}
                onBarcodeScanned={handleBarcodeScanned}
            />

            {/* Overlay visual: moldura e texto de instrução */}
            <View style={styles.overlay}>
                <View style={styles.scanFrame} />
                <Text style={styles.instruction}>
                    Aponte a câmera para o código de barras.
                </Text>
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.cancelButtonText}>
                        Cancelar
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.l,
        backgroundColor: colors.background,
    },
    permissionText: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: spacing.l,
        color: colors.text,
    },
    button: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.m,
        borderRadius: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        width: 280,
        height: 180,
        margin: 55,
        borderWidth: 2,
        borderColor: '#fff',
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    instruction: {
        color: '#fff',
        fontSize: 16,
        marginBottom: spacing.l,
        textAlign: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: spacing.m,
        paddingVertical: spacing.s,
        borderRadius: 8,
    },
    cancelButton: {
        bottom: 5,
        backgroundColor: 'rgba(55, 227, 16, 0.42)',
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.m,
        borderRadius: 8,
    },
    cancelButtonText: {
        color: '#fff',
        fontSize: 16,
    },
});